
export interface PrescriptionPdfData {
  doctorName: string;
  doctorDesignation?: string;
  doctorRegistration?: string;
  patientName: string;
  patientEmail?: string;
  patientPhone?: string;
  patientAddress?: string;
  appointmentDate?: string;
  appointmentTime?: string;
  instructions: string;
  followUpDate?: string;
  prescribedAt: string;
  prescriptionId: string;
}

export async function downloadPrescriptionPdf(data: PrescriptionPdfData) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  const W = pdf.internal.pageSize.getWidth();
  const H = pdf.internal.pageSize.getHeight();
  const M = 17;
  const CW = W - M * 2;
  const BOTTOM = H - 29;

  const C = {
    navy: [15, 23, 42],
    teal: [15, 118, 110],
    mint: [204, 251, 241],
    white: [255, 255, 255],
    slate: [71, 85, 105],
    muted: [100, 116, 139],
    border: [226, 232, 240],
    soft: [248, 250, 252],
    pale: [240, 253, 250],
  } as const;

  type Color = readonly [number, number, number];

  const fill = (c: Color) => pdf.setFillColor(...c);
  const stroke = (c: Color) => pdf.setDrawColor(...c);
  const color = (c: Color) => pdf.setTextColor(...c);

  const value = (text?: string) => text?.trim() || "N/A";

  let y = 0;

  const addPage = () => {
    pdf.addPage();
    fill(C.navy);
    pdf.rect(0, 0, W, 14, "F");
    fill(C.teal);
    pdf.rect(0, 14, W, 1.5, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8);
    color(C.white);
    pdf.text("MEDICAL PRESCRIPTION - CONTINUED", M, 9);
    y = 25;
  };

  const ensureSpace = (height: number) => {
    if (y + height > BOTTOM) addPage();
  };

  const drawHeader = () => {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(16);
    const nameLines: string[] = pdf.splitTextToSize(value(data.doctorName), CW - 25);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    const designationLines: string[] = data.doctorDesignation
      ? pdf.splitTextToSize(data.doctorDesignation, CW - 25)
      : [];
    const registrationLines: string[] = data.doctorRegistration
      ? pdf.splitTextToSize(`Registration No: ${data.doctorRegistration}`, CW - 25)
      : [];

    const headerH = Math.max(
      65,
      41 + nameLines.length * 7 +
        (designationLines.length + registrationLines.length) * 5.5
    );

    fill(C.navy);
    pdf.rect(0, 0, W, headerH, "F");

    fill(C.teal);
    pdf.roundedRect(M, 12, 16, 16, 3, 3, "F");

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(13);
    color(C.white);
    pdf.text("Rx", M + 8, 22.5, { align: "center" });

    pdf.setFontSize(9);
    color(C.mint);
    pdf.text("MEDICAL PRESCRIPTION", M + 22, 17);

    pdf.setFontSize(8);
    pdf.setFont("helvetica", "normal");
    color([148, 163, 184]);
    pdf.text("PATIENT COPY", W - M, 17, { align: "right" });

    let textY = 32;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(16);
    color(C.white);

    for (const line of nameLines) {
      pdf.text(line, M + 22, textY);
      textY += 7;
    }

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    color([203, 213, 225]);

    for (const line of [...designationLines, ...registrationLines]) {
      pdf.text(line, M + 22, textY);
      textY += 5.5;
    }

    fill(C.teal);
    pdf.rect(0, headerH, W, 2, "F");
    y = headerH + 13;
  };

  interface InfoField {
    label: string;
    text?: string;
  }

  const panelLines = (fields: InfoField[], panelW: number) => {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);

    return fields.map((field) => ({
      label: field.label,
      lines: pdf.splitTextToSize(value(field.text), panelW - 12) as string[],
    }));
  };

  const panelHeight = (
    fields: ReturnType<typeof panelLines>
  ) => 24 + fields.reduce((total, field) => total + 7 + field.lines.length * 4.6, 0) + 4;

  const drawInfoPanel = (
    x: number,
    top: number,
    width: number,
    height: number,
    title: string,
    fields: ReturnType<typeof panelLines>
  ) => {
    fill(C.white);
    stroke(C.border);
    pdf.setLineWidth(0.3);
    pdf.roundedRect(x, top, width, height, 3, 3, "FD");

    fill(C.pale);
    pdf.roundedRect(x + 1, top + 1, width - 2, 16, 2, 2, "F");

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9);
    color(C.teal);
    pdf.text(title, x + 6, top + 10.5);

    let fieldY = top + 22;

    for (const field of fields) {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7.5);
      color(C.muted);
      pdf.text(field.label.toUpperCase(), x + 6, fieldY);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      color(C.navy);

      field.lines.forEach((line, index) => {
        pdf.text(line, x + 6, fieldY + 5 + index * 4.6);
      });

      fieldY += 7 + field.lines.length * 4.6;
    }
  };

  const drawInformation = () => {
    const gap = 6;
    const panelW = (CW - gap) / 2;

    const patientFields = panelLines([
      { label: "Patient Name", text: data.patientName },
      { label: "Email Address", text: data.patientEmail },
      { label: "Contact Number", text: data.patientPhone },
      { label: "Address", text: data.patientAddress },
    ], panelW);

    const appointmentFields = panelLines([
      { label: "Appointment Date", text: data.appointmentDate },
      { label: "Consultation Time", text: data.appointmentTime },
      { label: "Prescribed On", text: data.prescribedAt },
      { label: "Prescription ID", text: data.prescriptionId },
    ], panelW);

    const height = Math.max(
      panelHeight(patientFields),
      panelHeight(appointmentFields)
    );

    ensureSpace(height + 10);

    drawInfoPanel(M, y, panelW, height, "PATIENT INFORMATION", patientFields);
    drawInfoPanel(
      M + panelW + gap,
      y,
      panelW,
      height,
      "CONSULTATION DETAILS",
      appointmentFields
    );

    y += height + 15;
  };

  const drawSectionTitle = (title: string) => {
    ensureSpace(16);

    fill(C.teal);
    pdf.roundedRect(M, y - 4, 2.5, 9, 1, 1, "F");

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    color(C.navy);
    pdf.text(title, M + 7, y + 2);

    y += 13;
  };

  const drawInstructions = () => {
    drawSectionTitle("PRESCRIPTION INSTRUCTIONS");

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);

    const lines: string[] = [];
    const paragraphs = value(data.instructions).split(/\r?\n/);

    for (const paragraph of paragraphs) {
      if (!paragraph.trim()) {
        lines.push("");
      } else {
        lines.push(...(pdf.splitTextToSize(paragraph, CW - 20) as string[]));
      }
    }

    const lineHeight = 6;
    let index = 0;

    while (index < lines.length) {
      if (BOTTOM - y < 33) addPage();

      const capacity = Math.floor((BOTTOM - y - 15) / lineHeight);
      const chunk = lines.slice(index, index + capacity);
      const boxHeight = 14 + chunk.length * lineHeight;

      fill(C.soft);
      stroke(C.border);
      pdf.roundedRect(M, y, CW, boxHeight, 3, 3, "FD");

      fill(C.teal);
      pdf.rect(M, y + 3, 1.5, boxHeight - 6, "F");

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      color(C.slate);

      chunk.forEach((line, lineIndex) => {
        if (line) {
          pdf.text(line, M + 8, y + 11 + lineIndex * lineHeight);
        }
      });

      y += boxHeight + 9;
      index += chunk.length;
    }
  };

  const drawFollowUp = () => {
    if (!data.followUpDate) return;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    const dateLines: string[] = pdf.splitTextToSize(data.followUpDate, CW - 15);
    const boxHeight = Math.max(21, 14 + dateLines.length * 5);

    ensureSpace(boxHeight + 8);

    fill(C.pale);
    stroke([153, 246, 228]);
    pdf.roundedRect(M, y, CW, boxHeight, 3, 3, "FD");

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8);
    color(C.teal);
    pdf.text("FOLLOW-UP APPOINTMENT", M + 6, y + 7);

    pdf.setFontSize(10);
    color(C.navy);
    dateLines.forEach((line, index) => {
      pdf.text(line, M + 6, y + 14 + index * 5);
    });

    y += boxHeight + 11;
  };

  const drawPrescriber = () => {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    const nameLines: string[] = pdf.splitTextToSize(value(data.doctorName), CW);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    const designationLines: string[] = data.doctorDesignation
      ? pdf.splitTextToSize(data.doctorDesignation, CW)
      : [];
    const registrationLines: string[] = data.doctorRegistration
      ? pdf.splitTextToSize(`Registration: ${data.doctorRegistration}`, CW)
      : [];

    const height = 22 +
      nameLines.length * 5.5 +
      (designationLines.length + registrationLines.length) * 4.5;

    ensureSpace(height);

    stroke(C.border);
    pdf.line(M, y, W - M, y);
    y += 9;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8);
    color(C.teal);
    pdf.text("PRESCRIBED BY", M, y);
    y += 7;

    pdf.setFontSize(10);
    color(C.navy);

    for (const line of nameLines) {
      pdf.text(line, M, y);
      y += 5.5;
    }

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    color(C.muted);

    for (const line of [...designationLines, ...registrationLines]) {
      pdf.text(line, M, y);
      y += 4.5;
    }
  };

  const drawFooters = () => {
    const total = pdf.getNumberOfPages();

    for (let page = 1; page <= total; page++) {
      pdf.setPage(page);

      stroke(C.border);
      pdf.setLineWidth(0.3);
      pdf.line(M, H - 19, W - M, H - 19);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(7.5);
      color(C.muted);
      pdf.text("System-generated copy | No digital signature attached", M, H - 12);
      pdf.text(`Page ${page} of ${total}`, W - M, H - 12, {
        align: "right",
      });
    }
  };

  drawHeader();
  drawInformation();
  drawInstructions();
  drawFollowUp();
  drawPrescriber();
  drawFooters();

  const safeId = data.prescriptionId
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 40);

  pdf.save(`prescription-${safeId || "record"}.pdf`);
}

import { getDashboardMetaData } from "@/services/meta/metaManagement";
import { IAdminDashboardMeta } from "../../../../../types/meta.interface";


const PatientDashboardPage = async() => {

    const result = await getDashboardMetaData();

    const data: IAdminDashboardMeta = result.data;

    console.log(data);

    return (
        <>
            <div></div>
        </>
    );
};

export default PatientDashboardPage;
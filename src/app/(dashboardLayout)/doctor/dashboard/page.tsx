import { getDashboardMetaData } from "@/services/meta/metaManagement";
import { IDoctorDashboardMeta } from "../../../../../types/meta.interface";


const DoctorDashboardPage = async () => {

    const result = await getDashboardMetaData();

    const data: IDoctorDashboardMeta = result.data;

    console.log(data);

    return (

        <div>

        </div>
    );
};

export default DoctorDashboardPage;
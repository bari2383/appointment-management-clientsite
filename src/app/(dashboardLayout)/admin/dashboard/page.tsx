import UnderConstructionPage from "@/components/shared/UnderConstruction";
import { getDashboardMetaData } from "@/services/meta/metaManagement";
import { IAdminDashboardMeta } from "../../../../../types/meta.interface";



const AdminDashboardPage = async () => {

    const result = await getDashboardMetaData();

    const data: IAdminDashboardMeta = result.data;

    console.log(data);

    return (
        <>
            <UnderConstructionPage />
        </>
    );
};

export default AdminDashboardPage;
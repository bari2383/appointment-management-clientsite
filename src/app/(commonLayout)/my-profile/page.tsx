import MyProfileContent from "@/components/moduels/Profile/MyProfileContent";
import UnderConstructionPage from "@/components/shared/UnderConstruction";
import { getSpeacialities } from "@/services/admin/specialitiesManagement";
import { getUserInfo } from "@/services/auth/getUserInfo";



const MyProfilePage = async () => {

    const user = await getUserInfo();
    const specialties = await getSpeacialities()


    console.log(user);

    return (
        <>
            <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

                <MyProfileContent user={user} specialties={specialties?.data} />

            </main>
        </>
    );
};

export default MyProfilePage;
import { Navigate, Outlet } from "react-router-dom";
import { useGlobal } from "../../hooks/useContext";

export default function AuthCheck() {
    const { userCurrent } = useGlobal()

    if (userCurrent) {
        return (
            <>
                <Outlet />
            </>
        )
    }
    else {
        return <Navigate to='/login' replace />
    }
}
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import Header from "./components/custom/Header";
import { Toaster } from "./components/ui/sonner";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { addUserData, setUserLoading } from "./features/user/userFeatures";
import { startUser } from "./Services/login";

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const { userData: user, isLoading } = useSelector((state) => state.editUser || {});
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchUser = async () => {
      dispatch(setUserLoading(true));
      try {
        const response = await startUser();
        if (response?.statusCode === 200 && response?.data) {
          dispatch(addUserData(response.data));
        } else {
          dispatch(addUserData(null));
        }
      } catch (error) {
        dispatch(addUserData(null));
      }
    };

    fetchUser();
  }, [dispatch]);

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/", { replace: true });
    }
  }, [user, isLoading, navigate]);

  return (
    <>
      {location.pathname !== "/ai-chat" && <Header user={user} />}
      <Outlet />
      <Toaster />
    </>
  );
}

export default App;

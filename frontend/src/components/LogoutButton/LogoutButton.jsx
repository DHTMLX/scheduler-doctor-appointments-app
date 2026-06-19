import { CiLogout } from "react-icons/ci";
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { clearSession } from '../../auth/session';

const LogoutButton = () => {
  const navigate = useNavigate();
  const isOpen = useSelector((state) => state.sidebar.isOpen);
  const handleLogout = () => {
    // Clear the whole auth session (token, user id, role, and prefill keys)
    clearSession();
    // Redirect to login page
    navigate('/login');
  };

  return (
    <div
      className={`${
        isOpen ? "gap-2" : "w-[64px]"
      } relative h-[64px] pl-5 flex items-center pb-10 cursor-pointer mt-auto transition-all duration-300 ease-in-out`}
      onClick={handleLogout}
    >
      <CiLogout className={`w-5 h-5 bg-componentColor fill-[color:var(--color-error)] `} />
      <button 
        className={`${ 
          isOpen ? "opacity-100" : "invisible opacity-0"
        } absolute left-12 top-[-2px] transition-opacity duration-200 ease-in-out bg-componentColor text-[color:var(--color-error)] `}
      >
        Logout
      </button>
    </div>
  );
};
export default LogoutButton;

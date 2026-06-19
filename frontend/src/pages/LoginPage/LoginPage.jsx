import { useNavigate } from 'react-router-dom';
import { FaUser } from 'react-icons/fa';
import { FaUserShield } from 'react-icons/fa';

import createApiClient from '../../apiClient';
import { clearSession, setSession } from '../../auth/session';
const Login = () => {
  const navigate = useNavigate();

  const handleLogin = async (email, password) => {
    // Start every login from a clean slate so a stale/expired session can't
    // interfere with the attempt.
    clearSession();
    const apiClient = createApiClient();
    try {
      const response = await apiClient.post('/login', {
        email,
        password,
      });

      setSession({
        token: response.data.token,
        userId: response.data.user.id,
        role: response.data.user.role,
      });

      if (response && response.data) {
        if (response.data.user.role == 'client') {
          navigate('/client/new-appointment');
        } else if (response.data.user.role == 'manager') {
          navigate('/manager/dashboard');
        }
      }
    } catch (error) {
      console.error(
        'Login error:',
        error.response ? error.response.data : error.message
      );
      alert('Invalid credentials');
    }
  };
  return (
    <>
      <div className="flex h-full flex-col items-center justify-center">
        <div className="bg-componentColor text-textColor min-w-[280px] rounded-lg p-4 shadow-2xl">
          <h2>Login</h2>
          <form className="flex flex-col pt-4">
            <button
              type="button"
              onClick={() =>
                handleLogin('client@example.com', 'clientpassword')
              }
              className="hover:bg-buttonColor flex items-center justify-center gap-2 rounded-lg border px-10 py-2 hover:text-white"
            >
              <FaUser /> Login as Client
            </button>
            <button
              type="button"
              onClick={() =>
                handleLogin('manager@example.com', 'managerpassword')
              }
              className="hover:bg-buttonColor mt-4 flex items-center justify-center gap-2 rounded-lg border px-10 py-2 hover:text-white"
            >
              <FaUserShield /> Login as Manager
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default Login;

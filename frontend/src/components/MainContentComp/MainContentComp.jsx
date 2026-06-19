import { forwardRef } from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Topbar from '../Topbar/Topbar';

const MainContent = forwardRef((props, ref) => {
  const isOpen = useSelector(state => state.sidebar.isOpen);
  return (
    <div
      className={`${isOpen ? 'max-sm:hidden' : 'max-sm:block'} flex flex-col gap-4 self-stretch overflow-auto sm:p-4`}
    >
      <Topbar ref={ref} />
      <div className="flex-1 overflow-y-auto p-4 max-sm:h-full sm:pt-0">
        <Outlet />
      </div>
    </div>
  );
});
export default MainContent;

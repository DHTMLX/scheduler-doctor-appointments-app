import { useDispatch, useSelector } from 'react-redux';
import * as FaIcons from 'react-icons/fa';
import { useLocation } from 'react-router-dom';
import { toggleSidebar } from '../../features/sidebarSlice';

export default function Header() {
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const hideBurger = pathname === '/login' || pathname === '/';
  if (!hideBurger) {
    console.log('Header: pathname', pathname);
  }
  const { settings } = useSelector(state => state.settings);
  return (
    <header className="sticky top-0 z-20 flex w-full items-center gap-4 bg-[var(--color-base-component)] px-4 py-2 pl-4 shadow">
      {!hideBurger && (
        <button
          onClick={() => dispatch(toggleSidebar())}
          aria-label="Toggle sidebar"
          className="rounded-md p-1 transition-colors hover:bg-[var(--toggle-sidebar-btn-bg-hover)]"
        >
          <FaIcons.FaBars className="h-6 w-6" />
        </button>
      )}

      <h2 className="truncate text-lg font-semibold">
        {settings && settings[0]?.name
          ? settings[0].name
          : 'React Doctor Appointment Demo App'}
      </h2>

      <div className="ml-auto flex items-center gap-4"></div>
    </header>
  );
}

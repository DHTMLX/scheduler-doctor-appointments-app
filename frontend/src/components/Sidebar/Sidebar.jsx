import { clsx } from 'clsx';
import { NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useMediaQuery } from 'react-responsive';
import { collapseSidebar } from '../../features/sidebarSlice';
import LogoutButton from '../LogoutButton/LogoutButton';
import ThemeSwitch from '../ThemeSwitcher/ThemeSwitcher';

const navLinkClasses = (isActive, isOpen) =>
  clsx(
    'flex items-center p-4 hover:bg-buttonColor group fill-textColor',
    'transition-colors duration-200',
    {
      'bg-buttonColor text-white': isActive,
      'pl-5 gap-2': isOpen,
      'pl-5': !isOpen,
    }
  );

function Sidebar({ sidebarData }) {
  const dispatch = useDispatch();
  const isOpen = useSelector(state => state.sidebar.isOpen);
  const isMobile = useMediaQuery({ maxWidth: 639 });
  const handleTabClick = () => {
    if (isMobile && isOpen) dispatch(collapseSidebar());
  };

  return (
    <aside
      aria-label="Main navigation"
      className={clsx(
        'bg-componentColor text-textColor sticky top-[60px] z-10 flex h-[calc(100vh-60px)] flex-col max-sm:w-full',
        'transition-width duration-300 ease-in-out',
        {
          'w-[250px]': isOpen,
          'w-[64px]': !isOpen,
        }
      )}
    >
      <ul className="flex flex-1 flex-col pt-2">
        {sidebarData?.map(item => (
          <li
            key={item.id}
            className="transition-colors hover:bg-opacity-80"
            onClick={handleTabClick}
          >
            <NavLink
              to={item.path}
              className={({ isActive }) => navLinkClasses(isActive, isOpen)}
              end
            >
              {item.icon}
              <p
                className={clsx(
                  'text-nowrap transition-opacity',
                  'group-hover:text-white',
                  {
                    'absolute ml-8 opacity-100': isOpen,
                    'absolute left-[-300px] w-0 opacity-0': !isOpen,
                  }
                )}
              >
                {item.title}
              </p>
            </NavLink>
          </li>
        ))}

        <div className="mt-auto">
          <ThemeSwitch />
          <LogoutButton />
        </div>
      </ul>
    </aside>
  );
}

export default Sidebar;

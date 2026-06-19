import { useState } from 'react';
import { useSelector } from 'react-redux';

const ThemeSwitch = () => {
  const [theme, setTheme] = useState('light');
  const isOpen = useSelector(state => state.sidebar.isOpen);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
    document.documentElement.setAttribute(
      'data-theme',
      theme === 'light' ? 'dark' : 'light'
    );
  };

  return (
    <div
      className={`${
        isOpen ? 'gap-2 pl-5' : ''
      } text-textColor relative flex items-center text-nowrap p-4 pl-5 transition-all duration-300`}
    >
      <button
        onClick={toggleTheme}
        className={`relative inline-block h-5 w-10 cursor-pointer rounded-full bg-[--color-base-300]`}
        role="switch"
      >
        <span
          className={`absolute left-1 top-1 h-3 w-3 rounded-full bg-white transition-all duration-300 ease-in-out ${
            theme === 'dark' ? (isOpen ? 'translate-x-5' : 'translate-x-3') : ''
          }`}
        ></span>
      </button>
      <p
        className={`absolute left-16 top-[12px] ${
          isOpen ? 'opacity-100' : 'opacity-0'
        } text-textColor ml-2 transition-all duration-200 ease-in-out`}
      >
        {theme === 'light' ? 'Light' : 'Dark'} Theme
      </p>
    </div>
  );
};
export default ThemeSwitch;

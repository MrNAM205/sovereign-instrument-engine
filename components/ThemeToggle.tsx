import React from 'react';
import { useTheme } from './ThemeContext';

const ThemeToggle: React.FC = () => {
  const { theme, setTheme } = useTheme();

  const handleThemeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setTheme(event.target.value as 'light' | 'dark' | 'sovereign');
  };

  return (
    <div className="theme-toggle flex items-center space-x-2">
      <label htmlFor="theme-select" className="text-text-color">Theme:</label>
      <select
        id="theme-select"
        value={theme}
        onChange={handleThemeChange}
        className="p-2 border border-gray-300 rounded-md bg-white text-text-color shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="light">Light Mode</option>
        <option value="dark">Dark Mode</option>
        <option value="sovereign">Sovereign Mode</option>
      </select>
    </div>
  );
};

export default ThemeToggle;

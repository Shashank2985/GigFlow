/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                upwork: {
                    green: '#14a800',
                    'green-hover': '#108a00',
                    dark: '#001e00',
                    light: '#f2f7f2', // Light grayish green background
                    gray: '#e4ebe4', // Border colors
                    text: '#001e00',
                    'text-light': '#5e6d55'
                }
            },
            fontFamily: {
                sans: ['"Neue Montreal"', 'Helvetica', 'Arial', 'sans-serif'],
            },
            boxShadow: {
                'card': '0 0 0 1px #e4ebe4',
                'card-hover': '0 0 0 1px #14a800',
            }
        },
    },
    plugins: [],
}

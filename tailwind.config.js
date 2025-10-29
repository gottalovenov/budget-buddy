
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        "bb-teal": "#36C2CE",
        "bb-blue": "#3C79E6",
      },
      backgroundImage: {
        "bb-gradient": "linear-gradient(to right, #36C2CE, #3C79E6)"
      }
    }
  },
  plugins: []
};

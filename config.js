// ตั้งค่าสีม่วง สีทอง และฟอนต์ของเว็บ
tailwind.config = {
    theme: {
        extend: {
            fontFamily: {
                sans: ['Sarabun', 'sans-serif'],
                heading: ['Kanit', 'sans-serif'],
            },
            colors: {
                rmutp: {
                    50: '#f5f3ff',
                    100: '#ede9fe',
                    200: '#ddd6fe',
                    600: '#4c1d95',
                    700: '#3b1578',
                    800: '#2e1065',
                    900: '#1e1b4b',
                },
                gold: {
                    400: '#fbbf24',
                    500: '#f59e0b',
                    600: '#d97706',
                }
            }
        }
    }
}

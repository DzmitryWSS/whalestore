// the admin sign-in page is not for search engines
export const metadata = {
  title: 'Вход в панель администратора',
  robots: { index: false, follow: false },
}

export default function Layout({ children }) {
  return children
}

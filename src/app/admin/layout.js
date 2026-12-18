import AdminLayoutClient from "./AdminLayoutClient";

export const instant = false;

export default function AdminLayout({ children }) {
    return (
        <AdminLayoutClient>
            {children}
        </AdminLayoutClient>
    );
}

import { Bell, Search, UserCircle } from "lucide-react";
import { useEffect, useState } from "react";

function Navbar({ title }) {

  const [user, setUser] = useState({
    name: "User",
    role: "USER"
  });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);

        setUser({
          name: parsedUser.name || parsedUser.email || "User",
          role: parsedUser.role || "USER"
        });

      } catch (error) {
        console.error("Unable to read logged-in user:", error);
      }
    }
  }, []);

  const displayRole = user.role
    .replace("ROLE_", "")
    .toLowerCase()
    .replace(/^./, char => char.toUpperCase());

  return (
    <header className="navbar">

      <div>
        <small>BEST OUTGOING MCA STUDENT PORTAL</small>
        <h2>{title}</h2>
      </div>

      <div className="navbar-right">

        <div className="search-box">
          <Search size={17} />
          <input placeholder="Search..." />
        </div>

        <Bell size={21} />

        <div className="admin-profile">
          <UserCircle size={28} />

          <div>
            <strong>{user.name}</strong>
            <small>{displayRole}</small>
          </div>
        </div>

      </div>

    </header>
  );
}

export default Navbar;

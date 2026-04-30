
import { NavLink } from "react-router-dom";

export default function Navbar() {
  return (
    <nav style={{ padding: "10px", borderBottom: "1px solid #ccc" }}>
      <NavLink to="/" style={linkStyle}>
        Partite
      </NavLink>
      {" | "}
      <NavLink to="/new" style={linkStyle}>
        Nuova partita
      </NavLink>
    </nav>
  );
}

const linkStyle = ({ isActive }) => ({
  fontWeight: isActive ? "bold" : "normal",
  color: isActive ? "blue" : "white",
  textDecoration: "none",
  marginRight: "10px"
});

import React from "react";
import { BiAlignJustify } from "react-icons/bi";
import { Link } from "react-router-dom";
import "../components/style/style.css"



const Header = ({ currentUser, onLogout }) => {
    return (
        <header className="header">
            <div className="container">
                <h1><Link to = "/"> TravelRoutes </Link></h1>
                <nav>
                    {currentUser ? (
                        <>
                        <Link to = "/feed"> Лента</Link>
                        <Link to = "/profile"> Профиль</Link>
                        <button onClick={onLogout}>Выйти</button>
                        </>
                    ): (
                        <>
                            <Link to="/login" className="auth-link">Вход</Link>
                            <span className="separator"> | </span>
                            <Link to="/register" className="auth-link">Регистрация</Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    )
}
export default Header;
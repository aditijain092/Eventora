import React, { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import { Link } from 'react-router-dom';
import { FaTicketAlt } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
    const { user, logout } = React.useContext(AuthContext);
    const navigate = useNavigate();

    const handlelogout = () => {
        logout();
        navigate('/login');
    };
    return (
        <nav className="bg-gray-900 px-6 py-3">

            <div className="flex flex-row items-center justify-between w-full">
                <Link to="/" className="text-white text-[17px] font-bold flex items-center gap-2">
                    <FaTicketAlt />Eventora
                </Link>
                <div className="flex items-center justify-end gap-10 sm:gap-10">
                    <Link to="/" className="text-gray-200 hover:text-white transition cursor-pointer">Events</Link>
                    {user ? (
                        <>
                            <Link to={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'} className="text-gray-200 hover:text-white transition">Dashboard</Link>
                            <button onClick={handlelogout} className="bg-gray-700 hover:bg-black text-white px-4 py-2 transition">Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="text-gray-200 hover:text-white transition">Login</Link>
                            <Link to="/register" className="bg-white text-gray-900 hover:bg-gray-100 px-4 py-2 transition">Sign Up</Link>
                        </>
                    )}
                </div>

            </div>

        </nav >
    )
}
export default Navbar


{/* 
    
    import React, { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import { Link } from 'react-router-dom';
import {FaTicketAlt} from 'react-icons/fa'
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
    const { user, logout } = React.useContext(AuthContext);
    const navigate = useNavigate();

    const handlelogout = () => {
        logout();
        navigate('/login');
    };
    return (
        <nav className="bg-gray-900 shadow-lg">
            <div className="container mx-auto px-4">
                <div className="flex flex-col items-center justify-between h-16">
                    <Link to="/" className="text-white text-2xl font-bold flex items-center gap-2">
                    <FaTicketAlt/>Eventora
                    </Link>
                    <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6"></div>
                    <Link to="/" className="text-gray-200 hover:text-white transition cursor-pointer">Events</Link>
                    {user ? (
                        <>
                        <Link to ={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'} className="text-gray-200 hover:text-white transition">Dashboard</Link>
                        <button onClick={handlelogout} className="bg-gray-700 hover:bg-black text-white px-4 py-2 transition">Logout</button>
                        </>
                        ) : (
                        <>
                        <Link to="/login" className="text-gray-200 hover:text-white transition">Login</Link>
                        <Link to="/register" className="bg-white text-gray-900 hover:bg-gray-100 px-4 py-2 transition">Sign Up</Link>
                        </>
                        )}
                </div>
            </div>

        </nav>
    )}
export default Navbar

    */}
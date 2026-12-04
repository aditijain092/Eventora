import React, { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/axios';
import { FaTicketAlt, FaTimesCircle } from 'react-icons/fa';

const UserDashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return
        }
        fetchBookings();
    }, [user, navigate]);

    const fetchBookings = async () => {
        try {
            const { data } = await api.get('/bookings/my');
            setBookings(data);
        } catch (err) {
            console.error('Error fetching bookings', error);
        } finally {
            setLoading(false);
        }
    };

    const cancelBooking = async (id) => {
        if (!window.confirm('Are you sure you want to cancel this booking request?')) return;
        try {
            await api.delete(`/bookings/${id}`);
            fetchBookings();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to cancel');
        }
    };

    if (loading) return <div className='py-20 text-center text-xl font-semibold'>Loading bookings...</div>;

    return (
        <div className='max-w-6xl mx-auto'>
            <div className='flex items-center gap-4 mb-12'>
                <div className='w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-xl font-bold text-gray-700'>
                    {user?.name?.charAt(0)?.toUpperCase() || 'S'}
                </div>
                <div className='flex flex-col items-center sm:items-start'>
                    <h1 className='text-3xl font-extrabold text-gray-900'>Welcome, {user?.name}!</h1>
                    <p className='text-gray-500 flex items-center justify-center sm:justify-start gap-2'>
                        <span className='w-2 h-2 bg-green-500 rounded-full'></span> User Dashboard
                    </p>
                </div>
            </div>

            {/* Title */}
            <div className='flex items-center justify-between mb-6'>
                <h2 className='gap-2 text-xl sm:text-2xl font-bold text-gray-800 flex items-center sm:gap-3'>
                    <FaTicketAlt className='text-gray-700' /> My Bookings requests
                </h2>
            </div>

            {/* Bookings List */}
            <div className='grid gap-6'>
                {bookings.length === 0 ? (
                    <div className='bg-white rounded-xl shadow-sm p-12 text-center border border-gray-100'>
                        <p className='text-xl text-gray-500 mb-6 font-medium'>No bookings yet.</p>
                        <Link to='/' className='inline-block bg-gray-900 hover:bg-black text-white font-bold py-3 px-8 rounded-lg transition shadow-md'>
                            Browse Events
                        </Link>
                    </div>
                ) : (
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
                        {bookings.map((booking) => (
                            <div key={booking._id} className='border border-gray-100 rounded-xl p-6 bg-white shadow-sm overflow-hidden flex flex-col'>
                                <div className='p-6 border border-gray-50 flex-grow'>
                                    {booking.eventId ? (
                                        <>
                                            <div className='flex justify-between items-start mb-4'>
                                                <h3 className='font-bold text-gray-900 leading-tight'>
                                                    {booking.eventId.title}
                                                </h3>
                                                <div className='flex flex-col gap-1 items-end'>
                                                    <span className={`px-2 py-1 text-[10px] font-black tracking-wider rounded uppercase ${booking.status === 'confirmed' ? 'bg-green-100 text-green-700' : booking.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'} `}>
                                                        {booking.status}
                                                    </span>
                                                    {booking.status !== 'cancelled' && (
                                                        <span className={`px-2 py-1 text-[10px] font-black tracking-wider rounded uppercase ${booking.paymentStatus === 'paid' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'} `}>
                                                            {booking.paymentStatus.replace('_', '')}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className='space-y-1 text-sm text-gray-500 mb-4'>
                                                <p><strong className='text-gray-700'>Date:</strong> {new Date(booking.eventId.date).toLocaleDateString()}</p>
                                                <p><strong className='text-gray-700'>Amount:</strong> {booking.amount === 0 ? 'Free' : `₹${booking.amount}`}</p>
                                                <p><strong className='text-gray-700'>Requested:</strong> {new Date(booking.createdAt).toLocaleDateString()}</p>
                                            </div>
                                        </>
                                    ) : (
                                        <p className='text-red-500'>Event details unavailable(might have been deleted)</p>
                                    )}
                                    <div className='p-4 bg-gray-50 flex justify-between items-center shrink-0'>
                                        {booking.eventId && booking.status !== 'cancelled' ?
                                            (
                                                <>
                                                    <Link to={`/events/${booking.eventId._id}`} className='text-sm font-semibold text-gray-900 hover:underline'>
                                                        View Event
                                                    </Link>
                                                    <button onClick={() => cancelBooking(booking._id)} className='text-sm font-semibold text-red-500 hover:text-red-600 flex items-center gap-1'>
                                                        <FaTimesCircle />Cancel
                                                    </button>
                                                </>
                                            ) : (
                                                <div className='w-full text-center text-sm text-gray-500 italic'>Booking Cancelled</div>
                                            )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserDashboard;
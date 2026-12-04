import { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/axios';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showEventForm, setShowEventForm] = useState(false);
    const [formData, setFormData] = useState({
        title: '', description: '', date: '', location: '', category: '', totalSeats: '', availableSeats: '', ticketPrice: '', imageUrl: ''
    })

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/login');
            return
        }
        fetchData();
    }, [user, navigate]);

    const fetchData = async () => {
        try {
            const [eventsRes, bookingsRes] = await Promise.all([
                api.get('/events'), 
                api.get('/bookings/all') //Admin gets all bookings
            ]);
            setEvents(eventsRes.data);
            setBookings(bookingsRes.data);
        } catch (err) {
            console.error('Error fetching admin data', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateEvent = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                totalSeats: Number(formData.totalSeats),
                availableSeats: Number(formData.availableSeats) || Number(formData.totalSeats),
                ticketPrice: Number(formData.ticketPrice),
            };
            await api.post('/events', payload);
            setShowEventForm(false);
            setFormData({ title: '', description: '', date: '', location: '', category: '', totalSeats: '', availableSeats: '', ticketPrice: '', imageUrl: '' });
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || 'Error creating event')
        }
    };

    const handleDeleteEvent = async (id) => {
        if (!window.confirm('Are you sure you want to delete this event?')) return;
            try {
                await api.delete(`/events/${id}`);
                fetchData();
            } catch (error) {
                alert('Error deleting event');
            }
    };

    const handleConfirmBooking = async (id, type) => {
        try {
            if (type === 'paid') {
                // Approve as Paid -> confirmBooking with paid
                await api.put(`/bookings/${id}/confirm`, { paymentStatus: 'paid' });
            }
            else if (type === 'undecided') {
                // Approve Undecided -> confirmBooking with non_paid
                await api.put(`/bookings/${id}/confirm`, { paymentStatus: 'non_paid' });
            }
            else if (type === 'reject') {
                // Reject -> cancelBooking
                await api.delete(`/bookings/${id}`);
            }
            fetchData(); // refresh list
        } catch (error) {
            alert(error.response?.data?.message || 'Error confirming booking');
        }
    };

    const handleCancelBooking = async (id) => {
        if (window.confirm('Cancel this booking request?')) {
            try {
                await api.delete(`/bookings/${id}`);
                fetchData();
            } catch (error) {
                alert(err.response?.data?.message || 'Error cancelling booking');
            }
        }
    };


    if (loading) return <div className='text-center py-20 text-xl font-semibold'>Loading...</div>;

    return (
        <div className='max-w-7xl mx-auto px-4 py-6'>
            <div className='bg-black text-white rounded-2xl p-6 sm:p-8 shadow=lg flex justify-between items-center mb-8'>
                <div>
                    <h1 className='text-2xl sm:text-3xl font-extrabold mb-2'>Admin Dashboard</h1>
                    <p className='text-gray-300'>Manage events and manually confirm bookings.</p>
                </div>
                <button onClick={() => setShowEventForm(!showEventForm)}
                    className='md-auto bg-white text-black font-bold py-3 px-6 rounded-xl'
                >
                    {showEventForm ? 'Cancel Creation' : '+ Create New Event'}
                </button>
            </div>

            {/* Admin Seats Row */}
            <div className='grid grid-cols-1 md:grid-cols-3 gap-6 mb-8'>
                <div className='bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between'>
                    <div>
                        <p className='text-sm font-bold text-gray-500 uppercase tracking-wider mb-1'>Total Revenue</p><h3 className='text-3xl font-extrabold text-green-600'>₹{bookings.reduce((sum, b) => sum + (b.totalAmount || b.amount || 0), 0)}</h3>
                    </div>
                    <div className='w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-500 text-xs'>₹</div>
                </div>

                <div className='bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between'>
                    <div>
                        <p className='text-sm font-bold text-gray-500 uppercase tracking-wider mb-1'>Paid Clients</p><h3 className='text-3xl font-extrabold text-green-600'>{new Set(bookings.filter(b => b.paymentStatus === 'paid').map(b => b.user?.id || b.userId?._id ||b.userId)).size}</h3>
                    </div>
                    <div className='w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-500 text-xs'>👤</div>
                </div>

                <div className='bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between'>
                    <div>
                        <p className='text-sm font-bold text-gray-500 uppercase tracking-wider mb-1'>Pending Requests</p><h3 className='text-3xl font-extrabold text-green-600'>{bookings.filter(b => b.status === 'pending').length}</h3>
                    </div>
                    <div className='w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-500 text-xs'>⏳</div>
                </div>
            </div>



            {showEventForm && (
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-2xl font-bold mb-6 text-gray-800">Create New Event</h2>

                    <form onSubmit={handleCreateEvent} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input required type="text" placeholder="Event Title" value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="border px-4 py-3 rounded-lg" />
                        <input required type="text" placeholder="Category (e.g., Tech, Music)" value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            className="border px-4 py-3 rounded-lg" />
                        <input required type="date" value={formData.date}
                            onChange={(e) => setFormData({ ...formData, date: e.target.value })} className="border px-4 py-3 rounded-lg" />
                        <input required type="text" placeholder="Location" value={formData.location}
                            onChange={(e) => setFormData({ ...formData, location: e.target.value })} className="border px-4 py-3 rounded-lg" />
                        <input required type="number" placeholder="Total Seats" value={formData.totalSeats}
                            onChange={(e) => setFormData({ ...formData, totalSeats: e.target.value })} className="border px-4 py-3 rounded-lg" />
                        <input required type="number" placeholder="Ticket Price (0 for free)" value={formData.ticketPrice}
                            onChange={(e) => setFormData({ ...formData, ticketPrice: e.target.value })} className="border px-4 py-3 rounded-lg" />

                        <div className="md:col-span-2">
                            <input type="text" placeholder="Image URL (Provide any direct link)" value={formData.imageUrl}
                                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                className="border px-4 py-3 rounded-lg w-full" />
                        </div>

                        <textarea required placeholder="Event Description" value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="border px-4 py-3 rounded-lg md:col-span-2 h-32"></textarea>

                        <button type="submit" className="bg-gray-900 text-white px-6 py-3 rounded-lg md:col-span-2">
                            Publish Event
                        </button>
                    </form>
                </div>
            )}

            <div className='grid lg:grid-cols-2 gap-8 w-full items-stretch'>
                {/* All Events */}
                <div className='w-full min-w-0'>
                    <h2 className='font-bold mb-4'><span className='text-xs bg-gray-100 px-2 py-0.5 rounded-full mr-2'>{events.length}</span>All Events</h2>
                    <div className='space-y-3'>
                        {events.map(ev => (
                            <div key={ev._id} className='bg-white p-5 rounded-xl border flex justify-between items-center w-full'>
                                <div className='flex-1 min-w-0'>
                                    <p className='font-bold text-sm'>{ev.title}</p>
                                    <p className='text-xs text-gray-500 mt-1'>🔵 {new Date(ev.date).toLocaleDateString()} &nbsp; <span className='text-green-600'>🟢 {ev.availableSeats}/{ev.totalSeats} seats</span></p>
                                </div>
                                <button onClick={() => handleDeleteEvent(ev._id)} className='w-full sm:w-auto text-red-500 hover:text-white hover:bg-red-500 border border-red-200 px-4 py-2 rounded-lg text-sm font-bold transition shadow-sm shrink-0'>Delete</button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">

                        {events.length === 0 ? <li className="p-6 text-gray-500 text-center">No events created yet.</li> :
                            events.map(event => (
                                <div
                                    key={event._id}
                                    className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-gray-50 transition border-b border-gray-100 last:border-0">
                                    <div>
                                        <h4 className="font-bold text-gray-900 mb-1 leading-tight">
                                            {event.title}
                                        </h4>
                                        <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
                                            <span className="flex items-center gap-1 font-medium">
                                                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                                                {new Date(event.date).toLocaleDateString()}
                                            </span>
                                            <span className="flex items-center gap-1 font-medium"><div className={`w-2 h-2 rounded-full ${event.availableSeats > 0 ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                                {event.availableSeats}/{event.totalSeats} seats
                                            </span>
                                        </div>
                                    </div>
                                    <button onClick={() => handleDeleteEvent(event._id)}
                                        className='w-full sm:w-auto text-red-500 hover:text-white hover:bg-red-500 border border-red-200 px-4 py-2 rounded-lg text-sm font-bold transition shadow-sm shrink-0'>
                                        Delete
                                    </button>
                                </div>
                            ))}

                    </div> */}


                {/* Booking Requests */}
                <div className='flex flex-col h-0 overflow-hidden min-h-full'>
                    <h2 className='text-2xl font-bold mb-6 text-gray-800 flex items-center gap-3'>
                        <span className=' flex items-center justify-center text-sm text-yellow-700 rounded-full'>{bookings.length}</span>
                        Booking Requests</h2>
                    <div className='bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col h-full overflow-hidden'>
                        <ul className='divide-y divide-gray-100 flex-1 min-h-0 overflow-y-auto'>
                            {bookings.length === 0 ? <li className='p-6 text-gray-500 text-center'>No bookings yet.</li> :
                                bookings.map(booking => (
                                    <li key={booking._id} className={`p-6 hover:bg-gray-50 transition border-l-4 ${booking.status === 'pending' ? 'border-1-yellow-400' : booking.status === 'confirmed' ? 'border-1-green-400' : 'border-1-red-400'}`}>
                                        <div className='flex justify-between items-start mb-3'>
                                            <h4 className='font-bold text-sm'>{booking.eventId?.title || 'Deleted Event'}</h4>
                                            <div className='flex flex-col gap-1 items-end shrink-0 ml-4'>
                                                <span className={`px-2 py-1 text-[10px] font-black rounded uppercase tracking-wider
                                                     ${booking.status === 'confirmed' ? 'bg-green-100 text-green-700' : booking.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                    {booking.status}
                                                </span>
                                                {booking.status !== 'cancelled' &&
                                                    <span className={`px-2 py-1 text-[10px] font-black rounded uppercase tracking-wider ${booking.paymentStatus === 'paid' ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-200 text-gray-800'}`}>
                                                        {booking.paymentStatus.replace('_', ' ')}
                                                    </span>}
                                            </div>
                                            <div className='bg-gray-50 rounded-lg p-3 mb-3 text-sm font-bold border border-gray-100'>
                                                <p className="text-gray-700 flex items-center gap-2 mb-1">
                                                    <span className="font-bold w-16 text-gray-500 uppercase text-xs">
                                                        User:
                                                    </span>
                                                    <span className="font-semibold">{booking.userId?.name}</span>
                                                    <span className="text-gray-400">({booking.userId?.email})</span>
                                                </p>
                                                <p className="text-gray-700 flex items-center gap-2 mb-1">
                                                    <span className="font-bold w-16 text-gray-500 uppercase text-xs">
                                                        Amount:
                                                    </span>
                                                    <span className={`font-semibold ${booking.amount === 0 ? 'text-green-600' : ''}`}>{booking.amount === 0 ? 'Free' : `₹${booking.amount}`}</span>
                                                </p>
                                                <p className="text-gray-400 flex items-center gap-2 mb-1">
                                                    <span className="font-bold w-16 text-gray-500 uppercase text-xs">
                                                        Date:
                                                    </span>{new Date(booking.createdAt).toLocaleString()}
                                                </p>

                                            </div>
                                            
                                            {/* Action buttons for admin */}
                                            {booking.status === 'pending' && (
                                                <div className='flex flex-wrap gap-2 mt-2'>
                                                    <button onClick={() => handleConfirmBooking(booking._id, 'paid')} className="flex-1 min-w-[120px] bg-green-50 text-green-500 hover:bg-green-200 hover:text-white border border-green-200 text-xs font-bold py-2.5 px-3 rounded-lg shadow-sm transition">
                                                        ✓ Approve as Paid
                                                    </button>
                                                    <button onClick={() => handleConfirmBooking(booking._id, 'not_paid')} className="flex-1 min-w-[120px] bg-gray-50 text-gray-700 hover:bg-gray-800 hover:text-white border border-gray-200 text-xs font-bold py-2.5 px-3 rounded-lg shadow-sm transition">
                                                        ✓ Approve Undecided
                                                    </button>
                                                    <button onClick={() => handleConfirmBooking(booking._id, 'rejected')} className="w-[120px] bg-red-600 text-white-600 hover:bg-red-500 hover:text-white border border-red-200 text-xs font-bold py-2.5 px-3 rounded-lg shadow-sm transition">
                                                        X Reject
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </li>
                                ))
                            }
                        </ul>
                    </div>
                </div>
            </div>
        </div>

    );
};

export default AdminDashboard;

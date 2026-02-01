import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyReservations, cancelReservation } from '../store/slices/reservationsSlice';
import { Calendar, Clock, MapPin, X } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import './Reservations.css';

function Reservations() {
    const dispatch = useDispatch();
    const { reservations, loading } = useSelector((state) => state.reservations);

    useEffect(() => {
        dispatch(fetchMyReservations());
    }, [dispatch]);

    const handleCancelReservation = async (id) => {
        if (window.confirm('Are you sure you want to cancel this reservation?')) {
            const result = await dispatch(cancelReservation(id));
            if (cancelReservation.fulfilled.match(result)) {
                toast.success('Reservation cancelled successfully');
            } else {
                toast.error('Failed to cancel reservation');
            }
        }
    };

    const getStatusBadgeClass = (status) => {
        const statusMap = {
            pending: 'badge-warning',
            confirmed: 'badge-success',
            active: 'badge-info',
            completed: 'badge-success',
            cancelled: 'badge-error',
            expired: 'badge-error'
        };
        return `badge ${statusMap[status] || 'badge-info'}`;
    };

    if (loading) {
        return (
            <div className="reservations-page">
                <div className="container">
                    <div className="loading-container">
                        <div className="spinner"></div>
                        <p>Loading reservations...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="reservations-page">
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">
                        <Calendar size={32} />
                        My Reservations
                    </h1>
                    <p className="page-description">
                        View and manage your charging station reservations
                    </p>
                </div>

                {reservations.length === 0 ? (
                    <div className="empty-state card">
                        <Calendar size={64} />
                        <h3>No Reservations Yet</h3>
                        <p>You haven't made any reservations. Find a charging station to get started!</p>
                        <a href="/map" className="btn btn-primary">
                            Find Stations
                        </a>
                    </div>
                ) : (
                    <div className="reservations-grid">
                        {reservations.map((reservation) => (
                            <div key={reservation.id} className="reservation-card card">
                                <div className="reservation-header">
                                    <span className={getStatusBadgeClass(reservation.status)}>
                                        {reservation.status}
                                    </span>
                                    {['pending', 'confirmed'].includes(reservation.status) && (
                                        <button
                                            className="btn-cancel"
                                            onClick={() => handleCancelReservation(reservation.id)}
                                            title="Cancel reservation"
                                        >
                                            <X size={18} />
                                        </button>
                                    )}
                                </div>

                                <h3 className="reservation-station">
                                    {reservation.station?.name || 'Station'}
                                </h3>

                                <div className="reservation-details">
                                    <div className="detail-row">
                                        <MapPin size={16} />
                                        <span>{reservation.station?.location?.address || 'Address not available'}</span>
                                    </div>

                                    <div className="detail-row">
                                        <Calendar size={16} />
                                        <span>
                                            {format(new Date(reservation.startTime), 'MMM dd, yyyy')}
                                        </span>
                                    </div>

                                    <div className="detail-row">
                                        <Clock size={16} />
                                        <span>
                                            {format(new Date(reservation.startTime), 'HH:mm')} -{' '}
                                            {format(new Date(reservation.endTime), 'HH:mm')}
                                        </span>
                                    </div>
                                </div>

                                {reservation.estimatedCost && (
                                    <div className="reservation-cost">
                                        <span className="cost-label">Estimated Cost:</span>
                                        <span className="cost-value">€{reservation.estimatedCost.toFixed(2)}</span>
                                    </div>
                                )}

                                {reservation.actualCost && (
                                    <div className="reservation-cost">
                                        <span className="cost-label">Total Cost:</span>
                                        <span className="cost-value">€{reservation.actualCost.toFixed(2)}</span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Reservations;

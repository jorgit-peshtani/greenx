import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Search, MapPin, Navigation } from 'lucide-react';
import { mockStations } from '../data/mockStations';
import './Map.css';

function Map() {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCity, setSelectedCity] = useState('All');

    // Get unique cities for filter
    const cities = ['All', ...new Set(mockStations.map(station => station.location.city))];

    // Filter stations based on search and city
    const filteredStations = mockStations.filter(station => {
        const matchesSearch = station.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            station.location.address.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCity = selectedCity === 'All' || station.location.city === selectedCity;
        return matchesSearch && matchesCity;
    });

    const getStatusBadgeClass = (status) => {
        const statusMap = {
            available: 'badge-success',
            occupied: 'badge-warning',
            idling: 'badge-info', // idling is often 'busy' equivalent but let's stick to simple
            busy: 'badge-warning',
            offline: 'badge-error',
            maintenance: 'badge-info'
        };
        return `badge ${statusMap[status] || 'badge-info'}`;
    };

    return (
        <div className="map-page locations-page">
            <div className="container">
                <div className="locations-header">
                    <h1>Our Charging Locations</h1>
                    <p>Find our electric vehicle charging stations across Albania</p>
                </div>

                <div className="locations-controls">
                    <div className="search-bar">
                        <Search className="search-icon" size={20} />
                        <input
                            type="text"
                            placeholder="Search by name or street..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="city-filter">
                        {cities.map(city => (
                            <button
                                key={city}
                                className={`filter-btn ${selectedCity === city ? 'active' : ''}`}
                                onClick={() => setSelectedCity(city)}
                            >
                                {city}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="locations-grid">
                    {filteredStations.length === 0 ? (
                        <div className="empty-state">
                            <MapPin size={48} />
                            <h3>No locations found</h3>
                            <p>Try adjusting your search filters</p>
                        </div>
                    ) : (
                        filteredStations.map((station) => (
                            <div key={station.id} className="location-card card">
                                <div className="card-header">
                                    <div className="location-city">{station.location.city}</div>
                                    <span className={getStatusBadgeClass(station.status)}>
                                        {station.status}
                                    </span>
                                </div>
                                <h3 className="location-name">{station.name}</h3>
                                <div className="location-address">
                                    <MapPin size={16} />
                                    <span>{station.location.address}</span>
                                </div>

                                <div className="location-amenities">
                                    {station.amenities.map(amenity => (
                                        <span key={amenity} className="amenity-tag">{amenity}</span>
                                    ))}
                                </div>

                                <div className="location-connectors">
                                    <h4>Connectors</h4>
                                    <div className="connector-list">
                                        {station.connectors.map(connector => (
                                            <div key={connector.id} className="connector-item">
                                                <span className="connector-type">{connector.type}</span>
                                                <span className="connector-power">{connector.power} kW</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

export default Map;

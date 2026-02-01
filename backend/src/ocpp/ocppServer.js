import { WebSocketServer } from 'ws';
import { v4 as uuidv4 } from 'uuid';
import ChargingStation from '../models/ChargingStation.model.js';
import { io } from '../server.js';

let wss;
const connectedStations = new Map();

export async function startOCPPServer() {
    const OCPP_PORT = process.env.OCPP_SERVER_PORT || 9000;

    wss = new WebSocketServer({
        port: OCPP_PORT,
        path: '/ocpp'
    });

    console.log(`OCPP WebSocket server listening on port ${OCPP_PORT}`);

    wss.on('connection', (ws, req) => {
        const stationId = extractStationId(req.url);
        console.log(`Charging station connected: ${stationId}`);

        // Store connection
        connectedStations.set(stationId, {
            ws,
            stationId,
            connectedAt: new Date()
        });

        // Update station status
        updateStationStatus(stationId, 'available');

        ws.on('message', async (message) => {
            try {
                const data = JSON.parse(message.toString());
                await handleOCPPMessage(stationId, data, ws);
            } catch (error) {
                console.error('Error processing OCPP message:', error);
                sendOCPPError(ws, 'InternalError', 'Failed to process message');
            }
        });

        ws.on('close', () => {
            console.log(`Charging station disconnected: ${stationId}`);
            connectedStations.delete(stationId);
            updateStationStatus(stationId, 'offline');
        });

        ws.on('error', (error) => {
            console.error(`WebSocket error for station ${stationId}:`, error);
        });

        // Send BootNotification response
        sendBootNotificationResponse(ws);
    });

    return wss;
}

function extractStationId(url) {
    // Extract station ID from URL path: /ocpp/STATION_ID
    const match = url.match(/\/ocpp\/([^/?]+)/);
    return match ? match[1] : 'unknown';
}

async function handleOCPPMessage(stationId, message, ws) {
    const [messageType, messageId, action, payload] = message;

    console.log(`OCPP Message from ${stationId}:`, { messageType, messageId, action });

    switch (action) {
        case 'BootNotification':
            await handleBootNotification(stationId, payload, messageId, ws);
            break;

        case 'Heartbeat':
            await handleHeartbeat(stationId, messageId, ws);
            break;

        case 'StatusNotification':
            await handleStatusNotification(stationId, payload, messageId, ws);
            break;

        case 'Authorize':
            await handleAuthorize(stationId, payload, messageId, ws);
            break;

        case 'StartTransaction':
            await handleStartTransaction(stationId, payload, messageId, ws);
            break;

        case 'StopTransaction':
            await handleStopTransaction(stationId, payload, messageId, ws);
            break;

        case 'MeterValues':
            await handleMeterValues(stationId, payload, messageId, ws);
            break;

        default:
            console.warn(`Unknown OCPP action: ${action}`);
            sendOCPPError(ws, 'NotSupported', `Action ${action} is not supported`, messageId);
    }
}

async function handleBootNotification(stationId, payload, messageId, ws) {
    console.log(`BootNotification from ${stationId}:`, payload);

    // Update or create station in database
    try {
        await ChargingStation.upsert({
            stationId,
            name: payload.chargePointModel || stationId,
            status: 'available',
            lastHeartbeat: new Date(),
            connectors: payload.connectors || []
        });
    } catch (error) {
        console.error('Error updating station:', error);
    }

    const response = [
        3, // CALLRESULT
        messageId,
        {
            status: 'Accepted',
            currentTime: new Date().toISOString(),
            interval: 300 // Heartbeat interval in seconds
        }
    ];

    ws.send(JSON.stringify(response));
}

async function handleHeartbeat(stationId, messageId, ws) {
    // Update last heartbeat time
    try {
        await ChargingStation.update(
            { lastHeartbeat: new Date() },
            { where: { stationId } }
        );
    } catch (error) {
        console.error('Error updating heartbeat:', error);
    }

    const response = [
        3, // CALLRESULT
        messageId,
        {
            currentTime: new Date().toISOString()
        }
    ];

    ws.send(JSON.stringify(response));
}

async function handleStatusNotification(stationId, payload, messageId, ws) {
    console.log(`StatusNotification from ${stationId}:`, payload);

    const { connectorId, status, errorCode } = payload;

    // Update connector status in database
    try {
        const station = await ChargingStation.findOne({ where: { stationId } });
        if (station) {
            const connectors = station.connectors || [];
            const connectorIndex = connectors.findIndex(c => c.id === connectorId);

            if (connectorIndex >= 0) {
                connectors[connectorIndex].status = mapOCPPStatus(status);
                connectors[connectorIndex].errorCode = errorCode;
                await station.update({ connectors });
            }

            // Update overall station status
            const overallStatus = determineStationStatus(connectors);
            await station.update({ status: overallStatus });

            // Emit real-time update via Socket.IO
            if (io) {
                io.to(`station:${station.id}`).emit('station:status', {
                    stationId: station.id,
                    status: overallStatus,
                    connectors
                });
            }
        }
    } catch (error) {
        console.error('Error updating status:', error);
    }

    const response = [
        3, // CALLRESULT
        messageId,
        {}
    ];

    ws.send(JSON.stringify(response));
}

async function handleAuthorize(stationId, payload, messageId, ws) {
    console.log(`Authorize request from ${stationId}:`, payload);

    // In a real implementation, validate the idTag against user database
    const response = [
        3, // CALLRESULT
        messageId,
        {
            idTagInfo: {
                status: 'Accepted',
                expiryDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
            }
        }
    ];

    ws.send(JSON.stringify(response));
}

async function handleStartTransaction(stationId, payload, messageId, ws) {
    console.log(`StartTransaction from ${stationId}:`, payload);

    const transactionId = Math.floor(Math.random() * 1000000);

    // Update reservation to active status
    // This would be implemented with actual reservation logic

    const response = [
        3, // CALLRESULT
        messageId,
        {
            transactionId,
            idTagInfo: {
                status: 'Accepted'
            }
        }
    ];

    ws.send(JSON.stringify(response));
}

async function handleStopTransaction(stationId, payload, messageId, ws) {
    console.log(`StopTransaction from ${stationId}:`, payload);

    // Update transaction and reservation records
    // Calculate final cost based on energy consumed

    const response = [
        3, // CALLRESULT
        messageId,
        {
            idTagInfo: {
                status: 'Accepted'
            }
        }
    ];

    ws.send(JSON.stringify(response));
}

async function handleMeterValues(stationId, payload, messageId, ws) {
    console.log(`MeterValues from ${stationId}:`, payload);

    // Store meter values for billing and analytics
    // Emit real-time updates to connected clients

    const response = [
        3, // CALLRESULT
        messageId,
        {}
    ];

    ws.send(JSON.stringify(response));
}

function sendBootNotificationResponse(ws) {
    // This is sent automatically after connection
}

function sendOCPPError(ws, errorCode, errorDescription, messageId = '') {
    const error = [
        4, // CALLERROR
        messageId,
        errorCode,
        errorDescription,
        {}
    ];

    ws.send(JSON.stringify(error));
}

async function updateStationStatus(stationId, status) {
    try {
        await ChargingStation.update(
            { status },
            { where: { stationId } }
        );
    } catch (error) {
        console.error('Error updating station status:', error);
    }
}

function mapOCPPStatus(ocppStatus) {
    const statusMap = {
        'Available': 'available',
        'Occupied': 'occupied',
        'Reserved': 'reserved',
        'Unavailable': 'offline',
        'Faulted': 'maintenance'
    };

    return statusMap[ocppStatus] || 'offline';
}

function determineStationStatus(connectors) {
    if (!connectors || connectors.length === 0) return 'offline';

    const hasAvailable = connectors.some(c => c.status === 'available');
    const allOffline = connectors.every(c => c.status === 'offline');
    const hasMaintenance = connectors.some(c => c.status === 'maintenance');

    if (allOffline) return 'offline';
    if (hasMaintenance) return 'maintenance';
    if (hasAvailable) return 'available';

    return 'occupied';
}

// Remote commands to charging stations
export async function sendRemoteStartTransaction(stationId, connectorId, idTag) {
    const connection = connectedStations.get(stationId);
    if (!connection) {
        throw new Error('Station not connected');
    }

    const messageId = uuidv4();
    const message = [
        2, // CALL
        messageId,
        'RemoteStartTransaction',
        {
            connectorId,
            idTag
        }
    ];

    connection.ws.send(JSON.stringify(message));
    return messageId;
}

export async function sendRemoteStopTransaction(stationId, transactionId) {
    const connection = connectedStations.get(stationId);
    if (!connection) {
        throw new Error('Station not connected');
    }

    const messageId = uuidv4();
    const message = [
        2, // CALL
        messageId,
        'RemoteStopTransaction',
        {
            transactionId
        }
    ];

    connection.ws.send(JSON.stringify(message));
    return messageId;
}

export async function sendReserveNow(stationId, connectorId, expiryDate, reservationId, idTag) {
    const connection = connectedStations.get(stationId);
    if (!connection) {
        throw new Error('Station not connected');
    }

    const messageId = uuidv4();
    const message = [
        2, // CALL
        messageId,
        'ReserveNow',
        {
            connectorId,
            expiryDate,
            idTag,
            reservationId
        }
    ];

    connection.ws.send(JSON.stringify(message));
    return messageId;
}

export async function sendCancelReservation(stationId, reservationId) {
    const connection = connectedStations.get(stationId);
    if (!connection) {
        throw new Error('Station not connected');
    }

    const messageId = uuidv4();
    const message = [
        2, // CALL
        messageId,
        'CancelReservation',
        {
            reservationId
        }
    ];

    connection.ws.send(JSON.stringify(message));
    return messageId;
}

export function getConnectedStations() {
    return Array.from(connectedStations.keys());
}

export function isStationConnected(stationId) {
    return connectedStations.has(stationId);
}

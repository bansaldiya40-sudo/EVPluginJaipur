import { VehicleProfile } from '../state/types';

export const VEHICLE_NEXON: VehicleProfile = {
  id: 'nexon-ev',
  name: 'Tata Nexon EV (demo)',
  nameHi: 'Tata Nexon EV (डेमो)',
  batteryPercent: 38,
  connectorTypes: ['CCS2', 'Type 2'],
  batteryKWh: 40.5,
  maxAcceptKW: 50,
  rangeKm: 122,
};

export const VEHICLE_FLEET: VehicleProfile = {
  id: 'fleet-mg-zs',
  name: 'MG ZS EV · Fleet Cab',
  nameHi: 'MG ZS EV · फ़्लीट कैब',
  batteryPercent: 34,
  connectorTypes: ['CCS2'],
  batteryKWh: 50.3,
  maxAcceptKW: 50,
  rangeKm: 136,
  driverName: 'राजेश कुमार',
  fleetCompany: 'Rajasthan Cabs Pvt Ltd',
  fleetCreditINR: 42000,
};

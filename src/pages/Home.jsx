import React, { useState } from "react";
import {
   MapPin,
   Camera,
   CheckCircle,
   AlertTriangle,
   Wifi,
   WifiOff,
   Navigation,
} from "lucide-react";

const Home = () => {
   const [currentStop, setCurrentStop] = useState(0);
   const [isOnline, setIsOnline] = useState(true);
   const [scanMode, setScanMode] = useState(false);
   const [showCamera, setShowCamera] = useState(false);
   const [collectionEvents, setCollectionEvents] = useState([]);
   const [pendingSync, setPendingSync] = useState([]);
   const [currentEvent, setCurrentEvent] = useState(null);
   const [manualEntry, setManualEntry] = useState(false);
   const [showSuccess, setShowSuccess] = useState(false);

   const [manualType, setManualType] = useState("");
   const [manualAmount, setManualAmount] = useState("");
   const [manualStatus, setManualStatus] = useState("");

   const [route, setRoute] = useState([
      {
         id: "BIN-001",
         address: "123 Oak Street",
         lat: 40.7128,
         lng: -74.006,
         status: "pending",
      },
      {
         id: "BIN-002",
         address: "456 Maple Avenue",
         lat: 40.7138,
         lng: -74.007,
         status: "pending",
      },
      {
         id: "BIN-003",
         address: "789 Pine Road",
         lat: 40.7148,
         lng: -74.008,
         status: "pending",
      },
      {
         id: "BIN-004",
         address: "321 Elm Boulevard",
         lat: 40.7158,
         lng: -74.009,
         status: "pending",
      },
   ]);

   const wasteTypes = ["General", "Recycling", "Organic", "Hazardous"];
   const binStatus = ["Empty", "Half Full", "Full", "Overflow"];

   const getCurrentLocation = () => {
      return {
         lat: 40.7128 + currentStop * 0.001,
         lng: -74.006 + currentStop * 0.001,
      };
   };

   const handleScanRead = () => {
      setScanMode(true);
      setTimeout(() => {
         const randomSuccess = Math.random() > 0.2;
         if (randomSuccess) {
            const detectedData = {
               type: wasteTypes[Math.floor(Math.random() * wasteTypes.length)],
               amount: Math.floor(Math.random() * 100) + 10,
               status: binStatus[Math.floor(Math.random() * binStatus.length)],
            };
            setCurrentEvent(detectedData);
            setScanMode(false);
         } else {
            setScanMode(false);
            setManualEntry(true);
         }
      }, 1500);
   };

   const handleManualSubmit = () => {
      if (!manualType || !manualAmount || !manualStatus) {
         alert("Please fill all fields");
         return;
      }
      const event = {
         type: manualType,
         amount: parseInt(manualAmount),
         status: manualStatus,
      };
      setCurrentEvent(event);
      setManualEntry(false);
      setManualType("");
      setManualAmount("");
      setManualStatus("");
   };

   const handleConfirm = (withPhoto = false) => {
      const location = getCurrentLocation();
      const event = {
         binId: route[currentStop].id,
         address: route[currentStop].address,
         timestamp: new Date().toISOString(),
         location: location,
         wasteType: currentEvent.type,
         amount: currentEvent.amount,
         binStatus: currentEvent.status,
         hasPhoto: withPhoto,
         isException: currentEvent.status === "Overflow",
      };

      if (isOnline) {
         setCollectionEvents([...collectionEvents, event]);
      } else {
         setPendingSync([...pendingSync, event]);
      }

      const newRoute = [...route];
      newRoute[currentStop].status = "completed";
      setRoute(newRoute);
      setShowSuccess(true);

      setTimeout(() => {
         setShowSuccess(false);
         setCurrentEvent(null);
         if (currentStop < route.length - 1) {
            setCurrentStop(currentStop + 1);
         }
      }, 2000);
   };

   const handleCapturePhoto = () => {
      setShowCamera(true);
      setTimeout(() => {
         setShowCamera(false);
         handleConfirm(true);
      }, 1000);
   };

   const handleSkip = () => {
      const location = getCurrentLocation();
      const exceptionEvent = {
         binId: route[currentStop].id,
         address: route[currentStop].address,
         timestamp: new Date().toISOString(),
         location: location,
         exception: "Capacity warning - skipped",
         isException: true,
      };

      if (isOnline) {
         setCollectionEvents([...collectionEvents, exceptionEvent]);
      } else {
         setPendingSync([...pendingSync, exceptionEvent]);
      }

      const newRoute = [...route];
      newRoute[currentStop].status = "skipped";
      setRoute(newRoute);
      setCurrentEvent(null);
      if (currentStop < route.length - 1) {
         setCurrentStop(currentStop + 1);
      }
   };

   const handleRestart = () => {
      setCurrentStop(0);
      setCollectionEvents([]);
      setPendingSync([]);
      setRoute([
         {
            id: "BIN-001",
            address: "123 Oak Street",
            lat: 40.7128,
            lng: -74.006,
            status: "pending",
         },
         {
            id: "BIN-002",
            address: "456 Maple Avenue",
            lat: 40.7138,
            lng: -74.007,
            status: "pending",
         },
         {
            id: "BIN-003",
            address: "789 Pine Road",
            lat: 40.7148,
            lng: -74.008,
            status: "pending",
         },
         {
            id: "BIN-004",
            address: "321 Elm Boulevard",
            lat: 40.7158,
            lng: -74.009,
            status: "pending",
         },
      ]);
   };

   const completedStops = route.filter(
      (stop) => stop.status === "completed"
   ).length;
   const progressPercentage = (completedStops / route.length) * 100;

   if (showSuccess) {
      return (
         <div className="min-h-screen bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center p-4">
            <div className="text-center text-white">
               <CheckCircle className="w-24 h-24 mx-auto mb-4 animate-bounce" />
               <h2 className="text-3xl font-bold mb-2">Collection Saved!</h2>
               <p className="text-lg">
                  {isOnline
                     ? "Event recorded successfully"
                     : "Pending Sync - Will upload when online"}
               </p>
            </div>
         </div>
      );
   }

   if (currentStop >= route.length) {
      return (
         <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full text-center">
               <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
               <h2 className="text-3xl font-bold text-gray-800 mb-4">
                  Route Completed!
               </h2>
               <p className="text-gray-600 mb-6">
                  All stops have been processed
               </p>
               <div className="bg-gray-100 rounded-lg p-4 mb-4">
                  <p className="text-sm text-gray-600">
                     Total Collections: {collectionEvents.length}
                  </p>
                  <p className="text-sm text-gray-600">
                     Pending Sync: {pendingSync.length}
                  </p>
               </div>
               <button
                  onClick={handleRestart}
                  className="bg-blue-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-600 transition"
               >
                  Start New Route
               </button>
            </div>
         </div>
      );
   }

   return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
         <div className="bg-white shadow-md">
            <div className="max-w-4xl mx-auto px-4 py-4">
               <div className="flex justify-between items-center">
                  <h1 className="text-2xl font-bold text-gray-800">
                     Waste Collection
                  </h1>
                  <div className="flex items-center gap-2">
                     {isOnline ? (
                        <Wifi className="w-5 h-5 text-green-500" />
                     ) : (
                        <WifiOff className="w-5 h-5 text-red-500" />
                     )}
                     <span className="text-sm text-gray-600">
                        {isOnline ? "Online" : "Offline Mode"}
                     </span>
                  </div>
               </div>

               <div className="mt-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                     <span>Route Progress</span>
                     <span>
                        {completedStops} / {route.length} stops
                     </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                     <div
                        className="bg-blue-500 h-3 rounded-full transition-all duration-500"
                        style={{ width: `${progressPercentage}%` }}
                     />
                  </div>
               </div>
            </div>
         </div>

         <div className="max-w-4xl mx-auto p-4">
            <div className="bg-white rounded-2xl shadow-xl p-6 mb-4">
               <div className="flex items-start justify-between mb-4">
                  <div>
                     <h2 className="text-xl font-bold text-gray-800 mb-1">
                        Next Stop
                     </h2>
                     <p className="text-gray-600">
                        {route[currentStop].address}
                     </p>
                  </div>
                  <div className="bg-blue-100 px-4 py-2 rounded-lg">
                     <p className="text-sm font-semibold text-blue-800">
                        Stop {currentStop + 1}
                     </p>
                  </div>
               </div>

               <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                     <MapPin className="w-5 h-5 text-blue-500" />
                     <span className="font-semibold text-gray-700">
                        Bin ID: {route[currentStop].id}
                     </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                     <Navigation className="w-4 h-4" />
                     <span>
                        GPS: {route[currentStop].lat.toFixed(4)},{" "}
                        {route[currentStop].lng.toFixed(4)}
                     </span>
                  </div>
               </div>

               {!currentEvent && !manualEntry && (
                  <button
                     onClick={handleScanRead}
                     disabled={scanMode}
                     className={`w-full py-4 rounded-lg font-semibold text-white text-lg transition ${
                        scanMode
                           ? "bg-gray-400 cursor-not-allowed"
                           : "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg"
                     }`}
                  >
                     {scanMode ? (
                        <span className="flex items-center justify-center">
                           <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-2"></div>
                           Scanning...
                        </span>
                     ) : (
                        "Scan / Read Bin"
                     )}
                  </button>
               )}

               {manualEntry && (
                  <div className="border-2 border-yellow-300 rounded-lg p-4 bg-yellow-50">
                     <div className="flex items-center gap-2 mb-3">
                        <AlertTriangle className="w-5 h-5 text-yellow-600" />
                        <p className="font-semibold text-yellow-800">
                           Scan Failed - Manual Entry Required
                        </p>
                     </div>
                     <div className="space-y-3">
                        <div>
                           <label className="block text-sm font-medium text-gray-700 mb-1">
                              Waste Type
                           </label>
                           <select
                              value={manualType}
                              onChange={(e) => setManualType(e.target.value)}
                              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                           >
                              <option value="">Select type...</option>
                              {wasteTypes.map((type) => (
                                 <option key={type} value={type}>
                                    {type}
                                 </option>
                              ))}
                           </select>
                        </div>
                        <div>
                           <label className="block text-sm font-medium text-gray-700 mb-1">
                              Amount (kg)
                           </label>
                           <input
                              type="number"
                              value={manualAmount}
                              onChange={(e) => setManualAmount(e.target.value)}
                              min="0"
                              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                              placeholder="Enter amount"
                           />
                        </div>
                        <div>
                           <label className="block text-sm font-medium text-gray-700 mb-1">
                              Bin Status
                           </label>
                           <select
                              value={manualStatus}
                              onChange={(e) => setManualStatus(e.target.value)}
                              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                           >
                              <option value="">Select status...</option>
                              {binStatus.map((status) => (
                                 <option key={status} value={status}>
                                    {status}
                                 </option>
                              ))}
                           </select>
                        </div>
                        <button
                           onClick={handleManualSubmit}
                           className="w-full bg-blue-500 text-white py-2 rounded-lg font-semibold hover:bg-blue-600"
                        >
                           Submit Manual Entry
                        </button>
                     </div>
                  </div>
               )}

               {currentEvent && (
                  <div className="space-y-4">
                     <div className="bg-green-50 border-2 border-green-300 rounded-lg p-4">
                        <h3 className="font-semibold text-green-800 mb-3">
                           Detected Information
                        </h3>
                        <div className="grid grid-cols-3 gap-3">
                           <div className="bg-white p-3 rounded-lg">
                              <p className="text-xs text-gray-500 mb-1">Type</p>
                              <p className="font-semibold text-gray-800">
                                 {currentEvent.type}
                              </p>
                           </div>
                           <div className="bg-white p-3 rounded-lg">
                              <p className="text-xs text-gray-500 mb-1">
                                 Amount
                              </p>
                              <p className="font-semibold text-gray-800">
                                 {currentEvent.amount} kg
                              </p>
                           </div>
                           <div className="bg-white p-3 rounded-lg">
                              <p className="text-xs text-gray-500 mb-1">
                                 Status
                              </p>
                              <p className="font-semibold text-gray-800">
                                 {currentEvent.status}
                              </p>
                           </div>
                        </div>
                     </div>

                     {currentEvent.status === "Overflow" && (
                        <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
                           <div className="flex items-center gap-2 mb-3">
                              <AlertTriangle className="w-5 h-5 text-red-600" />
                              <p className="font-semibold text-red-800">
                                 Overflow Detected!
                              </p>
                           </div>
                           <p className="text-sm text-red-700 mb-3">
                              Photo evidence required for overflow exception
                           </p>
                           <button
                              onClick={handleCapturePhoto}
                              className="w-full bg-red-500 text-white py-3 rounded-lg font-semibold hover:bg-red-600 flex items-center justify-center gap-2"
                           >
                              <Camera className="w-5 h-5" />
                              Capture Photo Evidence
                           </button>
                        </div>
                     )}

                     <div className="flex gap-3">
                        {currentEvent.status !== "Overflow" && (
                           <>
                              <button
                                 onClick={() => handleConfirm(false)}
                                 className="flex-1 bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600 flex items-center justify-center gap-2"
                              >
                                 <CheckCircle className="w-5 h-5" />
                                 Confirm & Continue
                              </button>
                              <button
                                 onClick={handleCapturePhoto}
                                 className="px-6 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300"
                              >
                                 <Camera className="w-5 h-5" />
                              </button>
                           </>
                        )}
                     </div>

                     {currentEvent.amount > 80 &&
                        currentEvent.status !== "Overflow" && (
                           <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4">
                              <div className="flex items-center gap-2 mb-2">
                                 <AlertTriangle className="w-5 h-5 text-yellow-600" />
                                 <p className="font-semibold text-yellow-800">
                                    High Capacity Warning
                                 </p>
                              </div>
                              <p className="text-sm text-yellow-700 mb-3">
                                 Consider skipping or rerouting
                              </p>
                              <button
                                 onClick={handleSkip}
                                 className="w-full bg-yellow-500 text-white py-2 rounded-lg font-semibold hover:bg-yellow-600"
                              >
                                 Skip & Record Exception
                              </button>
                           </div>
                        )}
                  </div>
               )}
            </div>

            {showCamera && (
               <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
                  <div className="text-center text-white">
                     <Camera className="w-20 h-20 mx-auto mb-4 animate-pulse" />
                     <p className="text-xl">Capturing photo evidence...</p>
                  </div>
               </div>
            )}

            {pendingSync.length > 0 && (
               <div className="bg-orange-100 border-2 border-orange-300 rounded-lg p-4 mb-4">
                  <div className="flex items-center gap-2">
                     <WifiOff className="w-5 h-5 text-orange-600" />
                     <p className="font-semibold text-orange-800">
                        {pendingSync.length} event(s) pending sync
                     </p>
                  </div>
               </div>
            )}

            <button
               onClick={() => setIsOnline(!isOnline)}
               className="w-full mt-4 bg-gray-200 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-300"
            >
               Toggle Network Status (Demo)
            </button>
         </div>
      </div>
   );
};

export default Home;

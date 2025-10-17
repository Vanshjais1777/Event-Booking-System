import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Download, Calendar, MapPin, Ticket } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';
import { bookingsApi } from '../lib/api';
import type { Booking, Event } from '../types';

export default function BookingConfirmationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookingDetails();
    triggerConfetti();
  }, [id]);

  const triggerConfetti = () => {
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function () {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);

      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      });
    }, 250);

    // Cleanup the interval after duration
    setTimeout(() => clearInterval(interval), duration);
  };

    const fetchBookingDetails = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const bookingData = await bookingsApi.getById(parseInt(id));
      setBooking(bookingData);
      setEvent(bookingData.event || null);
    } catch (error) {
      console.error('Error fetching booking details:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadQRCode = () => {
    const svg = document.getElementById('qr-code') as unknown as SVGElement;
    if (!svg) {
      console.error('QR code element not found');
      return;
    }

    try {
      const svgData = new XMLSerializer().serializeToString(svg);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        console.error('Failed to get canvas context');
        return;
      }

      const img = new Image();
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        try {
          const url = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.download = `ticket-${booking?.id || 'unknown'}.png`;
          link.href = url;
          link.click();
        } catch (error) {
          console.error('Error creating downloadable image:', error);
        }
      };

      img.onerror = () => {
        console.error('Error loading QR code image');
      };

      img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
    } catch (error) {
      console.error('Error generating QR code download:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!booking || !event) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Booking Not Found</h2>
          <button
            onClick={() => navigate('/events')}
            className="text-blue-400 hover:text-blue-300"
          >
            Back to Events
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
      <div className="container mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-3xl mx-auto"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
            className="text-center mb-8"
          >
            <CheckCircle className="w-24 h-24 text-green-400 mx-auto mb-4" />
            <h1 className="text-5xl font-bold text-white mb-3">Booking Confirmed!</h1>
            <p className="text-slate-300 text-lg">
              Your tickets have been successfully booked
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm border border-slate-700 rounded-3xl overflow-hidden"
          >
            <div className="p-8 border-b border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-6">{event.title}</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="bg-blue-500/20 p-2 rounded-lg">
                      <Calendar className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">Date & Time</p>
                      <p className="text-white font-medium">
                        {new Date(event.eventDate).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-cyan-500/20 p-2 rounded-lg">
                      <MapPin className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">Location</p>
                      <p className="text-white font-medium">{event.location}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="bg-teal-500/20 p-2 rounded-lg">
                      <Ticket className="w-5 h-5 text-teal-400" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">Tickets</p>
                      <p className="text-white font-medium">{booking.numTickets} x ${event.price}</p>
                    </div>
                  </div>

                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                    <p className="text-sm text-slate-400 mb-1">Total Amount Paid</p>
                    <p className="text-3xl font-bold text-white">${booking.totalPrice}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8 bg-slate-900/50">
              <h3 className="text-xl font-bold text-white mb-6 text-center">
                Your Ticket QR Code
              </h3>

              <div className="flex flex-col items-center gap-6">
                <div className="bg-white p-6 rounded-2xl">
                  <QRCodeSVG
                    id="qr-code"
                    value={booking.qrCode || `booking-${booking.id}`}
                    size={200}
                    level="H"
                    includeMargin={true}
                  />
                </div>

                <div className="text-center">
                  <p className="text-slate-400 text-sm mb-2">Booking Reference</p>
                  <p className="text-white font-mono font-semibold text-lg">
                    {booking.qrCode || `booking-${booking.id}`}
                  </p>
                </div>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={downloadQRCode}
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-blue-500/30 transition-all"
                >
                  <Download className="w-5 h-5" />
                  Download Ticket
                </motion.button>
              </div>
            </div>

            <div className="p-8 border-t border-slate-700">
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-6">
                <h4 className="font-semibold text-white mb-3">Customer Details</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Name:</span>
                    <span className="text-white font-medium">{booking.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Email:</span>
                    <span className="text-white font-medium">{booking.customerEmail}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Mobile:</span>
                    <span className="text-white font-medium">{booking.customerMobile}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Booking Date:</span>
                    <span className="text-white font-medium">
                      {new Date(booking.bookingDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-center mt-8"
          >
            <p className="text-slate-400 mb-4">
              A confirmation email has been sent to {booking.customerEmail}
            </p>
            <button
              onClick={() => navigate('/events')}
              className="text-blue-400 hover:text-blue-300 font-semibold"
            >
              Browse More Events →
            </button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}


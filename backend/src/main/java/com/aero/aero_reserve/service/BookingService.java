
package com.aero.aero_reserve.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aero.aero_reserve.model.Booking;
import com.aero.aero_reserve.model.Flight;
import com.aero.aero_reserve.repository.BookingRepository;
import com.aero.aero_reserve.repository.FlightRepository;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final FlightRepository flightRepository;

    public BookingService(
            BookingRepository bookingRepository,
            FlightRepository flightRepository) {

        this.bookingRepository = bookingRepository;
        this.flightRepository = flightRepository;
    }

    @Transactional
    public Booking bookFlight(
            Long flightId,
            String passengerName,
            String passengerEmail,
            int seats) {

        // Validate passenger details
        if (passengerName == null || passengerName.isBlank()) {
            throw new RuntimeException("Passenger name is required");
        }

        if (passengerEmail == null || passengerEmail.isBlank()) {
            throw new RuntimeException("Passenger email is required");
        }

        // Validate seat count
        if (seats <= 0) {
            throw new RuntimeException("Invalid seat count");
        }

        // Lock flight record during booking
        Flight flight = flightRepository.findByIdForUpdate(flightId)
                .orElseThrow(() ->
                        new RuntimeException("Flight not found"));

        // Check seat availability
        if (flight.getRemainingSeats() < seats) {
            throw new RuntimeException("Not enough seats available");
        }

        // Update booked seats
        flight.setBookedSeats(flight.getBookedSeats() + seats);
        flightRepository.save(flight);

        // Create booking
        Booking booking = new Booking();
        booking.setFlightId(flightId);
        booking.setPassengerName(passengerName);
        booking.setPassengerEmail(passengerEmail);
        booking.setSeatsBooked(seats);
        booking.setTotalPrice(flight.getPrice() * seats);
        booking.setStatus("CONFIRMED");

        // Save booking
        return bookingRepository.save(booking);
    }
}

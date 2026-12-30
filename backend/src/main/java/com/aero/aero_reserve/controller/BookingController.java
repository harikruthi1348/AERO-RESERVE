
package com.aero.aero_reserve.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.aero.aero_reserve.model.Booking;
import com.aero.aero_reserve.service.BookingService;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public Booking bookFlight(@RequestBody BookingRequest request) {

        try {
            return bookingService.bookFlight(
                    request.getFlightId(),
                    request.getPassengerName(),
                    request.getPassengerEmail(),
                    request.getSeats()
            );

        } catch (RuntimeException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    e.getMessage()
            );
        }
    }

    public static class BookingRequest {

        private Long flightId;
        private String passengerName;
        private String passengerEmail;
        private int seats;

        public Long getFlightId() {
            return flightId;
        }

        public void setFlightId(Long flightId) {
            this.flightId = flightId;
        }

        public String getPassengerName() {
            return passengerName;
        }

        public void setPassengerName(String passengerName) {
            this.passengerName = passengerName;
        }

        public String getPassengerEmail() {
            return passengerEmail;
        }

        public void setPassengerEmail(String passengerEmail) {
            this.passengerEmail = passengerEmail;
        }

        public int getSeats() {
            return seats;
        }

        public void setSeats(int seats) {
            this.seats = seats;
        }
    }
}

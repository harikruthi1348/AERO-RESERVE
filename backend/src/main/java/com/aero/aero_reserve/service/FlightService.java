package com.aero.aero_reserve.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;

import com.aero.aero_reserve.model.Flight;
import com.aero.aero_reserve.repository.FlightRepository;

@Service
public class FlightService {

    private final FlightRepository flightRepository;

    public FlightService(FlightRepository flightRepository) {
        this.flightRepository = flightRepository;
    }

    public List<Flight> searchFlights(
            String source,
            String destination,
            LocalDate departureDate) {

        return flightRepository
            .findBySourceIgnoreCaseAndDestinationIgnoreCaseAndDepartureDate(
                source, destination, departureDate
            );
    }
}
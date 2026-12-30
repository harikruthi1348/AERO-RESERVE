package com.aero.aero_reserve.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.aero.aero_reserve.model.Booking;

public interface BookingRepository extends JpaRepository<Booking, Long> {
}
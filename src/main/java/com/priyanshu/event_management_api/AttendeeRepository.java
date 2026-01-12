package com.priyanshu.event_management_api;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AttendeeRepository extends JpaRepository<Attendee, Long> {

    // Custom query: find all attendees for a specific event
    List<Attendee> findByEventId(Long eventId);
}

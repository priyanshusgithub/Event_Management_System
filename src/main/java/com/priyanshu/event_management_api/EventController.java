package com.priyanshu.event_management_api;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventRepository eventRepository;
    private final AttendeeRepository attendeeRepository;

    public EventController(EventRepository eventRepository, AttendeeRepository attendeeRepository) {
        this.eventRepository = eventRepository;
        this.attendeeRepository = attendeeRepository;
    }

    // GET /api/events → returns all events
    @GetMapping
    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    // POST /api/events → creates a new event
    @PostMapping
    public ResponseEntity<Event> createEvent(@Valid @RequestBody Event event) {
        Event savedEvent = eventRepository.save(event);
        return ResponseEntity.ok(savedEvent);
    }  // ← Added missing }

    // GET /api/events/{id} → get one event by ID
    @GetMapping("/{id}")
    public ResponseEntity<Event> getEventById(@PathVariable Long id) {
        return eventRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // DELETE /api/events/{id} → delete an event
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long id) {
        if (eventRepository.existsById(id)) {
            eventRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    // Register a new attendee for an event
    @PostMapping("/{eventId}/attendees")
    public ResponseEntity<Attendee> registerAttendee(
            @PathVariable Long eventId,
            @Valid @RequestBody Attendee attendee) {

        Optional<Event> eventOptional = eventRepository.findById(eventId);
        if (eventOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        attendee.setEvent(eventOptional.get());
        Attendee savedAttendee = attendeeRepository.save(attendee);
        return ResponseEntity.ok(savedAttendee);
    }

    // Get all attendees for an event
    @GetMapping("/{eventId}/attendees")
    public ResponseEntity<List<Attendee>> getAttendeesForEvent(@PathVariable Long eventId) {
        if (!eventRepository.existsById(eventId)) {
            return ResponseEntity.notFound().build();
        }

        List<Attendee> attendees = attendeeRepository.findByEventId(eventId);
        return ResponseEntity.ok(attendees);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Event> updateEvent(@PathVariable Long id, @Valid @RequestBody Event updatedEvent) {
        if (!eventRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        updatedEvent.setId(id);
        Event saved = eventRepository.save(updatedEvent);
        return ResponseEntity.ok(saved);
}
}
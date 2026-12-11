package com.rescuelink.common.exception;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.MethodArgumentNotValidException;

import org.springframework.http.converter.HttpMessageNotReadableException;

import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>>
            handleResponseStatusException(
                    ResponseStatusException exception) {

        Map<String, Object> response =
                new LinkedHashMap<>();

        response.put("success", false);
        response.put(
                "status",
                exception.getStatusCode().value()
        );
        response.put(
                "message",
                exception.getReason()
        );
        response.put(
                "timestamp",
                Instant.now().toString()
        );

        return ResponseEntity
                .status(exception.getStatusCode())
                .body(response);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>>
            handleValidationException(
                    MethodArgumentNotValidException exception) {

        Map<String, String> errors =
                new LinkedHashMap<>();

        exception.getBindingResult()
                .getFieldErrors()
                .forEach(error ->
                    errors.putIfAbsent(
                            error.getField(),
                            error.getDefaultMessage()
                    )
                );

        Map<String, Object> response =
                new LinkedHashMap<>();

        response.put("success", false);
        response.put("status", 400);
        response.put("message", "Validation failed");
        response.put("errors", errors);
        response.put(
                "timestamp",
                Instant.now().toString()
        );

        return ResponseEntity
                .badRequest()
                .body(response);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>>
            handleInvalidRequestBody(
                    HttpMessageNotReadableException exception) {

        Map<String, Object> response =
                new LinkedHashMap<>();

        response.put("success", false);
        response.put("status", 400);
        response.put(
                "message",
                "Invalid request body or unsupported field value"
        );
        response.put(
                "timestamp",
                Instant.now().toString()
        );

        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(response);
    }
}
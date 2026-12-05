package com.Ecommerce.EcommerceBackend.exception;

import com.Ecommerce.EcommerceBackend.DTO.Response.ApiErrorResponse;
import com.Ecommerce.EcommerceBackend.DTO.Response.ApiErrorResponse.FieldErrorDetail;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.time.LocalDateTime;
import java.util.List;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log =
            LoggerFactory.getLogger(GlobalExceptionHandler.class);

    // ---------- helper ----------

    private ResponseEntity<ApiErrorResponse> build(
            HttpStatusCode status,
            String message,
            HttpServletRequest request,
            List<FieldErrorDetail> errors) {

        HttpStatus httpStatus = HttpStatus.resolve(status.value());

        ApiErrorResponse body = ApiErrorResponse.builder()
                .timestamp(LocalDateTime.now())
                .status(status.value())
                .error(httpStatus != null ? httpStatus.getReasonPhrase() : "Error")
                .message(message)
                .path(request.getRequestURI())
                .method(request.getMethod())
                .errors(errors)
                .build();

        return ResponseEntity.status(status).body(body);
    }

    // ---------- 1. ResponseStatusException (409 email exists, 404 not found, etc.) ----------
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ApiErrorResponse> handleResponseStatus(
            ResponseStatusException ex, HttpServletRequest request) {

        String message = ex.getReason() != null
                ? ex.getReason()
                : "Request could not be processed";

        return build(ex.getStatusCode(), message, request, null);
    }

    // ---------- 2. @RequestParam / @PathVariable validation via class-level @Validated ----------
    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ApiErrorResponse> handleConstraintViolation(
            ConstraintViolationException ex, HttpServletRequest request) {

        List<FieldErrorDetail> errors = ex.getConstraintViolations().stream()
                .map(v -> {
                    String path = v.getPropertyPath().toString();
                    // "registerUser.email" -> "email"
                    String field = path.contains(".")
                            ? path.substring(path.lastIndexOf('.') + 1)
                            : path;
                    return new FieldErrorDetail(field, v.getMessage());
                })
                .toList();

        return build(HttpStatus.BAD_REQUEST,
                "Validation failed for " + errors.size() + " field(s)",
                request, errors);
    }

    // ---------- 3. @Valid @RequestBody validation (LoginRequest) ----------
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrorResponse> handleBodyValidation(
            MethodArgumentNotValidException ex, HttpServletRequest request) {

        List<FieldErrorDetail> errors = ex.getBindingResult().getFieldErrors().stream()
                .map(f -> new FieldErrorDetail(f.getField(), f.getDefaultMessage()))
                .toList();

        return build(HttpStatus.BAD_REQUEST,
                "Validation failed for " + errors.size() + " field(s)",
                request, errors);
    }

    // ---------- 4. Built-in method validation (FIXED for Spring 7 / Boot 4) ----------
    @ExceptionHandler(HandlerMethodValidationException.class)
    public ResponseEntity<ApiErrorResponse> handleMethodValidation(
            HandlerMethodValidationException ex, HttpServletRequest request) {

        List<FieldErrorDetail> errors = ex.getParameterValidationResults().stream()
                .flatMap(r -> r.getResolvableErrors().stream()
                        .map(e -> {
                            String field = r.getMethodParameter().getParameterName();
                            return new FieldErrorDetail(
                                    field != null ? field : "parameter",
                                    e.getDefaultMessage());
                        }))
                .toList();

        return build(HttpStatus.BAD_REQUEST,
                "Validation failed for " + errors.size() + " field(s)",
                request, errors);
    }

    // ---------- 5. Required parameter missing ----------
    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ApiErrorResponse> handleMissingParam(
            MissingServletRequestParameterException ex, HttpServletRequest request) {

        String msg = "Required parameter '" + ex.getParameterName() + "' is missing";

        return build(HttpStatus.BAD_REQUEST, msg, request,
                List.of(new FieldErrorDetail(ex.getParameterName(), msg)));
    }

    // ---------- 6. Required multipart part missing ----------
    @ExceptionHandler(MissingServletRequestPartException.class)
    public ResponseEntity<ApiErrorResponse> handleMissingPart(
            MissingServletRequestPartException ex, HttpServletRequest request) {

        String msg = "Required part '" + ex.getRequestPartName() + "' is missing";

        return build(HttpStatus.BAD_REQUEST, msg, request,
                List.of(new FieldErrorDetail(ex.getRequestPartName(), msg)));
    }

    // ---------- 7. Wrong type (e.g. userId = "abc") ----------
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiErrorResponse> handleTypeMismatch(
            MethodArgumentTypeMismatchException ex, HttpServletRequest request) {

        String expected = ex.getRequiredType() != null
                ? ex.getRequiredType().getSimpleName()
                : "valid type";

        String msg = "Parameter '" + ex.getName() + "' must be a valid " + expected;

        return build(HttpStatus.BAD_REQUEST, msg, request,
                List.of(new FieldErrorDetail(ex.getName(), msg)));
    }

    // ---------- 8. Malformed / empty JSON body ----------
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiErrorResponse> handleUnreadable(
            HttpMessageNotReadableException ex, HttpServletRequest request) {

        return build(HttpStatus.BAD_REQUEST,
                "Request body is missing or malformed JSON",
                request, null);
    }

    // ---------- 9. File too large ----------
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ApiErrorResponse> handleMaxUpload(
            MaxUploadSizeExceededException ex, HttpServletRequest request) {

        return build(HttpStatus.CONTENT_TOO_LARGE,
                "Uploaded file is too large. Please upload a smaller file",
                request, null);
    }

    // ---------- 10. Wrong HTTP method ----------
    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ApiErrorResponse> handleMethodNotSupported(
            HttpRequestMethodNotSupportedException ex, HttpServletRequest request) {

        return build(HttpStatus.METHOD_NOT_ALLOWED,
                "Method '" + ex.getMethod() + "' is not allowed on this endpoint. "
                        + "Supported: " + ex.getSupportedHttpMethods(),
                request, null);
    }

    // ---------- 11. Wrong Content-Type ----------
    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    public ResponseEntity<ApiErrorResponse> handleMediaType(
            HttpMediaTypeNotSupportedException ex, HttpServletRequest request) {

        return build(HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                "Content type '" + ex.getContentType() + "' is not supported. "
                        + "Supported: " + ex.getSupportedMediaTypes(),
                request, null);
    }

    // ---------- 12. DB constraint (duplicate email/phone race condition) ----------
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiErrorResponse> handleDataIntegrity(
            DataIntegrityViolationException ex, HttpServletRequest request) {

        log.error("Data integrity violation at {}", request.getRequestURI(), ex);

        return build(HttpStatus.CONFLICT,
                "This data conflicts with an existing record (for example a duplicate email or phone number)",
                request, null);
    }

    // ---------- 13. URL does not exist (NEW) ----------
    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ApiErrorResponse> handleNoResource(
            NoResourceFoundException ex, HttpServletRequest request) {

        return build(HttpStatus.NOT_FOUND,
                "No endpoint exists at '" + request.getRequestURI() + "'. Check the URL",
                request, null);
    }

    // ---------- 14. Anything else: never leak stack traces ----------
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErrorResponse> handleAll(
            Exception ex, HttpServletRequest request) {

        log.error("Unexpected error at {}", request.getRequestURI(), ex);

        return build(HttpStatus.INTERNAL_SERVER_ERROR,
                "Something went wrong on our side. Please try again later",
                request, null);
    }
}
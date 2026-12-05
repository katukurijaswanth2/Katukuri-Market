package com.Ecommerce.EcommerceBackend.DTO.Response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiErrorResponse {

    private LocalDateTime timestamp;
    private int status;              // 400, 404, 409 ...
    private String error;            // "Bad Request", "Conflict" ...
    private String message;          // summary the user can read
    private String path;             // API path where the mistake happened
    private String method;           // GET / POST ...
    private List<FieldErrorDetail> errors; // exact field-level problems

    @Getter
    @AllArgsConstructor
    public static class FieldErrorDetail {
        private String field;
        private String message;
    }
}
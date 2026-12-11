package com.rescuelink.provider.dto;

import java.math.BigDecimal;
import jakarta.validation.constraints.*;

public record LocationRequest(

    @NotNull
    @DecimalMin("-90.0")
    @DecimalMax("90.0")
    @Digits(integer = 3, fraction = 7)
    BigDecimal latitude,

    @NotNull
    @DecimalMin("-180.0")
    @DecimalMax("180.0")
    @Digits(integer = 3, fraction = 7)
    BigDecimal longitude

) {}
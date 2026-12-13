package com.rescuelink.common.util;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;

public final class DateTimeUtil {

    private DateTimeUtil() {
    }

    public static OffsetDateTime withOffset(
            LocalDateTime dateTime) {

        if (dateTime == null) {
            return null;
        }

        return dateTime
                .atZone(ZoneId.systemDefault())
                .toOffsetDateTime();
    }
}
package com.rescuelink.provider;

import com.rescuelink.provider.entity.ServiceProviderProfile;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class LocationTimestampTest {
    @Test
    void storeWholeSecondsWithoutRoundingIntoTheNextDay() {
        var profile = new ServiceProviderProfile();
        var fix = LocalDateTime.of(2026, 12, 31, 23, 59, 59, 999_999_999);
        profile.setLastLocationAt(fix);
        assertEquals(fix.withNano(0), profile.getLastLocationAt());
        profile.setLastLocationAt(null);
        assertNull(profile.getLastLocationAt());
    }
}

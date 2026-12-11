package com.rescuelink.tracking.repository;

import java.time.LocalDateTime;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import com.rescuelink.tracking.entity.LocationUpdate;

public interface LocationCleanupRepository
        extends Repository<LocationUpdate, Long> {

    @Modifying
    @Query(value = """
        DELETE lu
        FROM location_updates lu
        INNER JOIN service_assignments sa
            ON lu.assignment_id = sa.id
        WHERE lu.recorded_at < :cutoff
          AND sa.status IN ('COMPLETED', 'CANCELLED')
        """, nativeQuery = true)
    int deleteOldLocationHistory(
            @Param("cutoff") LocalDateTime cutoff
    );
}
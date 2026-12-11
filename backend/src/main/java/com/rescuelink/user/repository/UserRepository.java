package com.rescuelink.user.repository;

import java.util.Optional;

import jakarta.persistence.LockModeType;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.rescuelink.common.enums.Role;
import com.rescuelink.common.enums.AccountStatus;
import com.rescuelink.user.entity.User;

public interface UserRepository
        extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByPhone(String phone);

    boolean existsByEmail(String email);

    boolean existsByPhone(String phone);

    boolean existsByEmailAndIdNot(
            String email,
            Long id
    );

    boolean existsByPhoneAndIdNot(
            String phone,
            Long id
    );

    long countByRole(Role role);

    long countByAccountStatus(AccountStatus status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT u FROM User u WHERE u.id = :id")
    Optional<User> findByIdForUpdate(
            @Param("id") Long id
    );

    @Query("""
        SELECT u FROM User u
        WHERE u.role <> :excludedRole
        AND (:role IS NULL OR u.role = :role)
        AND (:status IS NULL OR u.accountStatus = :status)
        AND (
            LOWER(u.fullName) LIKE LOWER(CONCAT('%', :search, '%'))
            OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))
            OR u.phone LIKE CONCAT('%', :search, '%')
        )
        """)
    Page<User> searchUsers(

            @Param("excludedRole") Role excludedRole,

            @Param("role") Role role,

            @Param("status") AccountStatus status,

            @Param("search") String search,

            Pageable pageable
    );
}
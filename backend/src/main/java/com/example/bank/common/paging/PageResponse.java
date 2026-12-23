package com.example.bank.common.paging;

import java.util.List;
import java.util.function.Function;

import org.springframework.data.domain.Page;

/** Shared envelope for paged lists, so every feature pages the same way. */
public record PageResponse<T>(List<T> items, int page, int size, long totalItems, int totalPages) {

    public static <E, T> PageResponse<T> of(Page<E> page, Function<E, T> mapper) {
        return new PageResponse<>(
                page.getContent().stream().map(mapper).toList(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages());
    }
}

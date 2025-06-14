package com.myshop.electronicsstorebackend.dto;
import java.math.BigDecimal;
public interface ProductSummaryProjection {
    Long getId();
    String getName();
    BigDecimal getPrice();
    Integer getStock();
    String getCategoryName();
    String getBrandName();
}

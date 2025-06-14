package com.myshop.electronicsstorebackend.dto;
import lombok.AllArgsConstructor;
import lombok.Data;
@Data
@AllArgsConstructor
public class OrderStatisticsResponse {
    private Long totalOrderCount;
    private Double totalRevenue;
    private String topProductName;
    private Long topProductSold;
}

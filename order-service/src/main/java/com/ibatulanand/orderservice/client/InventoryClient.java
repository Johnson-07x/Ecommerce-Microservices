package com.ibatulanand.orderservice.client;

import com.ibatulanand.orderservice.dto.InventoryDeductRequest;
import com.ibatulanand.orderservice.dto.InventoryResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "inventory-service", url = "${inventory.service.url}")
public interface InventoryClient {

    @GetMapping("/api/inventory")
    List<InventoryResponse> isInStock(@RequestParam("skuCode") List<String> skuCode);

    @PutMapping("/api/inventory/deduct")
    void deductStock(@RequestBody List<InventoryDeductRequest> deductRequests);
}

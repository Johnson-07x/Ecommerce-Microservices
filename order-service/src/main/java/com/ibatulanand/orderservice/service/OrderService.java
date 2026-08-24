package com.ibatulanand.orderservice.service;

import com.ibatulanand.orderservice.client.InventoryClient;
import com.ibatulanand.orderservice.dto.InventoryDeductRequest;
import com.ibatulanand.orderservice.dto.InventoryResponse;
import com.ibatulanand.orderservice.dto.OrderLineItemsDto;
import com.ibatulanand.orderservice.dto.OrderRequest;
import com.ibatulanand.orderservice.model.Order;
import com.ibatulanand.orderservice.model.OrderLineItems;
import com.ibatulanand.orderservice.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class OrderService {

    private final OrderRepository orderRepository;
    private final InventoryClient inventoryClient;

    public String placeOrder(OrderRequest orderRequest) {
        Order order = new Order();
        order.setOrderNumber(UUID.randomUUID().toString());

        List<OrderLineItems> orderLineItems = orderRequest.getOrderLineItemsDtoList()
                .stream()
                .map(this::mapToDto)
                .toList();
        order.setOrderLineItemsList(orderLineItems);

        List<String> skuCodes = order.getOrderLineItemsList().stream()
                .map(OrderLineItems::getSkuCode)
                .toList();

        List<InventoryResponse> inventoryResponses = inventoryClient.isInStock(skuCodes);

        // Build a map for quick lookup: skuCode -> available quantity (handle duplicates by summing)
        Map<String, Integer> inventoryMap = inventoryResponses.stream()
                .collect(Collectors.toMap(
                        InventoryResponse::getSkuCode,
                        r -> r.getQuantity() != null ? r.getQuantity() : 0,
                        Integer::sum
                ));

        // Check every ordered item exists in inventory and has sufficient stock
        for (OrderLineItems item : orderLineItems) {
            Integer available = inventoryMap.get(item.getSkuCode());
            if (available == null || available < item.getQuantity()) {
                return "Product unavailable, Please visit later";
            }
        }

        orderRepository.save(order);

        List<InventoryDeductRequest> deductRequests = orderLineItems.stream()
                .map(item -> new InventoryDeductRequest(item.getSkuCode(), item.getQuantity()))
                .toList();
        inventoryClient.deductStock(deductRequests);

        return "Order Placed Successfully!";
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found with id: " + id));
    }

    public Order updateOrder(Long id, OrderRequest orderRequest) {
        Order order = getOrderById(id);
        order.setOrderNumber(order.getOrderNumber());
        order.setOrderLineItemsList(orderRequest.getOrderLineItemsDtoList().stream()
                .map(this::mapToDto)
                .toList());
        return orderRepository.save(order);
    }

    public void deleteOrder(Long id) {
        if (!orderRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found with id: " + id);
        }
        orderRepository.deleteById(id);
    }

    private OrderLineItems mapToDto(OrderLineItemsDto orderLineItemsDto) {
        OrderLineItems orderLineItems = new OrderLineItems();
        orderLineItems.setPrice(orderLineItemsDto.getPrice());
        orderLineItems.setQuantity(orderLineItemsDto.getQuantity());
        orderLineItems.setSkuCode(orderLineItemsDto.getSkuCode());
        return orderLineItems;
    }
}

package com.ibatulanand.productservice.service;

import com.ibatulanand.productservice.dto.ProductRequest;
import com.ibatulanand.productservice.dto.ProductResponse;
import com.ibatulanand.productservice.model.Product;
import com.ibatulanand.productservice.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ProductService productService;

    @Test
    void shouldGetProductByIdAndUpdateProduct() {
        Product product = new Product();
        product.setId("p-1");
        product.setName("Laptop");
        product.setDescription("Gaming laptop");
        product.setPrice(new BigDecimal("1200.00"));

        when(productRepository.findById("p-1")).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenReturn(product);

        ProductResponse productResponse = productService.getProductById("p-1");
        assertNotNull(productResponse);
        assertEquals("p-1", productResponse.getId());

        ProductResponse updated = productService.updateProduct("p-1", new ProductRequest("Updated Laptop", "Updated description", new BigDecimal("1500.00")));
        assertEquals("Updated Laptop", updated.getName());
        assertEquals(new BigDecimal("1500.00"), updated.getPrice());
    }

    @Test
    void shouldGetAllProducts() {
        Product product = new Product();
        product.setId("p-2");
        product.setName("Phone");
        product.setDescription("Smartphone");
        product.setPrice(new BigDecimal("800.00"));

        when(productRepository.findAll()).thenReturn(List.of(product));

        List<ProductResponse> products = productService.getAllProducts();
        assertEquals(1, products.size());
        assertEquals("Phone", products.get(0).getName());
    }
}

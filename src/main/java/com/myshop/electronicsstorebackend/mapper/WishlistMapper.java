package com.myshop.electronicsstorebackend.mapper;
import com.myshop.electronicsstorebackend.dto.WishlistResponse;
import com.myshop.electronicsstorebackend.entity.Wishlist;
import com.myshop.electronicsstorebackend.service.IProductImageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import java.util.List;
import java.util.stream.Collectors;
@Component
@RequiredArgsConstructor
@Slf4j
public class WishlistMapper {
    private final IProductImageService productImageService;
    public WishlistResponse toWishlistResponse(Wishlist wishlist) {
        String imageUrl;
        try {
            imageUrl = productImageService.getPrimaryImageByProductId(wishlist.getProduct().getId()).imageUrl();
        } catch (Exception e) {
            log.debug("No primary image found for product {}, using fallback", wishlist.getProduct().getId());
            imageUrl = wishlist.getProduct().getImageUrl();
        }
        return new WishlistResponse(
                wishlist.getId(),
                wishlist.getProduct().getId(),
                wishlist.getProduct().getName(),
                wishlist.getProduct().getDescription(),
                imageUrl,
                wishlist.getProduct().getPrice(),
                wishlist.getProduct().getCategory() != null ? wishlist.getProduct().getCategory().getName() : null,
                wishlist.getProduct().getBrand() != null ? wishlist.getProduct().getBrand().getName() : null,
                wishlist.getAddedAt()
        );
    }
    public List<WishlistResponse> toWishlistResponseList(List<Wishlist> wishlists) {
        return wishlists.stream()
                .map(this::toWishlistResponse)
                .collect(Collectors.toList());
    }
}

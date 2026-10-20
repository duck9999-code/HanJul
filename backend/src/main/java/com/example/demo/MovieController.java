package com.example.demo;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

@RestController
@RequestMapping("/api/movies")
@CrossOrigin(origins = {
    "http://localhost:3000",
    "http://localhost:3001",
    "https://hanjul-1.onrender.com"
})
public class MovieController {

    @Value("${tmdb.access-token}")
    private String accessToken;

    private final RestClient restClient = RestClient.create();

    @GetMapping("/search")
    public String searchMovies(@RequestParam String query) {

        return restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .scheme("https")
                        .host("api.themoviedb.org")
                        .path("/3/search/movie")
                        .queryParam("query", query)
                        .queryParam("language", "ko-KR")
                        .build())
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
                .accept(MediaType.APPLICATION_JSON)
                .retrieve()
                .body(String.class);
    }
}
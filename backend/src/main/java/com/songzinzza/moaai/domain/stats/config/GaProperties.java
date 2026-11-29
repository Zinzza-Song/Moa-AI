package com.songzinzza.moaai.domain.stats.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "ga")
public class GaProperties {
  private String propertyId = "";
  private String credentialsPath = "";
}

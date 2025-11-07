import Head from "next/head";
import dynamic from "next/dynamic";
import geoData from "../data/dwaparYuga.geojson";
import styles from "../styles/Home.module.css";
import type { DwaparFeatureCollection } from "../types/dwapar";

const MapView = dynamic(() => import("../components/MapView"), {
  ssr: false
});

export default function Home() {
  const data = geoData as DwaparFeatureCollection;

  return (
    <>
      <Head>
        <title>Dwapar Yuga GeoJSON Atlas</title>
        <meta
          name="description"
          content="Interactive atlas of Dwapar Yuga kingdoms and sacred places rendered from GeoJSON data."
        />
      </Head>
      <main className={styles.main}>
        <header className={styles.header}>
          <h1>Dwapar Yuga GeoJSON Atlas</h1>
          <p>
            Explore a curated reconstruction of legendary realms, kingdoms, and cities from the
            Dwapar Yuga. Locations are georeferenced against the modern world for an immersive map
            experience.
          </p>
        </header>
        <section className={styles.mapSection}>
          <MapView data={data} />
        </section>
        <section className={styles.listSection}>
          <h2>Feature Inventory</h2>
          <ul>
            {data.features.map((feature) => (
              <li key={feature.properties?.id ?? feature.properties?.name}>
                <article className={styles.featureCard}>
                  <h3>{feature.properties?.name}</h3>
                  <p>
                    <strong>Type:</strong> {feature.properties?.category ?? "Unclassified"}
                  </p>
                  {feature.properties?.eraRole && (
                    <p>
                      <strong>Era Role:</strong> {feature.properties?.eraRole}
                    </p>
                  )}
                  {feature.properties?.modernEquivalent && (
                    <p>
                      <strong>Modern Equivalent:</strong> {feature.properties?.modernEquivalent}
                    </p>
                  )}
                  {feature.properties?.notes && <p>{feature.properties?.notes}</p>}
                </article>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}

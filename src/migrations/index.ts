import * as migration_20261106_095932_initial from './20261106_095932_initial';
import * as migration_20261111_022624_media_blur_and_object_key from './20261111_022624_media_blur_and_object_key';
import * as migration_20261111_035810_cms_simplification from './20261111_035810_cms_simplification';
import * as migration_20261204_012642_highlights_banner_type from './20261204_012642_highlights_banner_type';
import * as migration_20261204_024337_events_category from './20261204_024337_events_category';
import * as migration_20261204_042930_events_recurrence from './20261204_042930_events_recurrence';
import * as migration_20261204_044847_historia_paroquia_path from './20261204_044847_historia_paroquia_path';
import * as migration_20261204_045351_schedule_feast_end_time from './20261204_045351_schedule_feast_end_time';
import * as migration_20261204_051332_sacrament_guides_faq from './20261204_051332_sacrament_guides_faq';
import * as migration_20261204_051500_sacramentos_pastorais_conteudo from './20261204_051500_sacramentos_pastorais_conteudo';
import * as migration_20261204_112434_celebrations_month_week from './20261204_112434_celebrations_month_week';
import * as migration_20261204_135719_article_tags_attachment_reports from './20261204_135719_article_tags_attachment_reports';
import * as migration_20261204_204239_contribution_page_pix_campaigns from './20261204_204239_contribution_page_pix_campaigns';

export const migrations = [
  {
    up: migration_20261106_095932_initial.up,
    down: migration_20261106_095932_initial.down,
    name: '20261106_095932_initial',
  },
  {
    up: migration_20261111_022624_media_blur_and_object_key.up,
    down: migration_20261111_022624_media_blur_and_object_key.down,
    name: '20261111_022624_media_blur_and_object_key',
  },
  {
    up: migration_20261111_035810_cms_simplification.up,
    down: migration_20261111_035810_cms_simplification.down,
    name: '20261111_035810_cms_simplification',
  },
  {
    up: migration_20261204_012642_highlights_banner_type.up,
    down: migration_20261204_012642_highlights_banner_type.down,
    name: '20261204_012642_highlights_banner_type',
  },
  {
    up: migration_20261204_024337_events_category.up,
    down: migration_20261204_024337_events_category.down,
    name: '20261204_024337_events_category',
  },
  {
    up: migration_20261204_042930_events_recurrence.up,
    down: migration_20261204_042930_events_recurrence.down,
    name: '20261204_042930_events_recurrence',
  },
  {
    up: migration_20261204_044847_historia_paroquia_path.up,
    down: migration_20261204_044847_historia_paroquia_path.down,
    name: '20261204_044847_historia_paroquia_path',
  },
  {
    up: migration_20261204_045351_schedule_feast_end_time.up,
    down: migration_20261204_045351_schedule_feast_end_time.down,
    name: '20261204_045351_schedule_feast_end_time',
  },
  {
    up: migration_20261204_051332_sacrament_guides_faq.up,
    down: migration_20261204_051332_sacrament_guides_faq.down,
    name: '20261204_051332_sacrament_guides_faq',
  },
  {
    up: migration_20261204_051500_sacramentos_pastorais_conteudo.up,
    down: migration_20261204_051500_sacramentos_pastorais_conteudo.down,
    name: '20261204_051500_sacramentos_pastorais_conteudo',
  },
  {
    up: migration_20261204_112434_celebrations_month_week.up,
    down: migration_20261204_112434_celebrations_month_week.down,
    name: '20261204_112434_celebrations_month_week',
  },
  {
    up: migration_20261204_135719_article_tags_attachment_reports.up,
    down: migration_20261204_135719_article_tags_attachment_reports.down,
    name: '20261204_135719_article_tags_attachment_reports',
  },
  {
    up: migration_20261204_204239_contribution_page_pix_campaigns.up,
    down: migration_20261204_204239_contribution_page_pix_campaigns.down,
    name: '20261204_204239_contribution_page_pix_campaigns'
  },
];

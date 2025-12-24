import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class FunctionsService {
  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
  ) { }
  private castType = {
    'text': { 'type': 'TEXT', 'cast': true },
    'varchar': { 'type': 'VARCHAR(255)', 'cast': false },
    'int': { 'type': 'INT', 'cast': false },
    'bigint': { 'type': 'BIGINT', 'cast': false },
    'tinyint': { 'type': 'TINYINT', 'cast': false },
    'double': { 'type': 'DOUBLE', 'cast': false },
    'boolean': { 'type': 'TINYINT', 'cast': false },
    'date': { 'type': 'DATE', 'cast': false },
  };
  private catalogFields = {
    'varchar': ['nameKey', 'category', 'type'],
    'bigint': ['reputation', 'basePrice', 'price'],
    'boolean': ['isPriceless', 'sellableForMoney', 'sellableForCredit', 'sellableImmediate'],
    'int': ['creditPrice', 'maxPoints'],
    'tinyint': ['vaultType'],
    'text': [],
    'double': [],
    'date': []
  };
  private catalogTypesCache: string[] | null = null;

  private initializedFunctions: Array<{ type: string; functionName: string | null; fields: string[]; created: boolean }> = [];

  private async getRecordTypes(): Promise<string[]> {
    if (this.catalogTypesCache) {
      return this.catalogTypesCache;
    }
    const tables = await this.dataSource.query(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = DATABASE() 
      AND TABLE_NAME LIKE '%_items_catalog'
    `);

    return tables.map((row: { TABLE_NAME: string }) => {
      return row.TABLE_NAME;
    });
  }

  private async queryBase(functionName: string, type: keyof typeof this.castType) {
    const tables = await this.getRecordTypes();
    const sqlType = this.castType[type];
    const returnType = sqlType.type;
    const fields = this.catalogFields[type] || [];

    if (fields.length === 0) {
      return `
        CREATE FUNCTION ${functionName}(
          catalog_type VARCHAR(50),
          catalog_item_id INT,
          field_name VARCHAR(50)
        ) RETURNS ${returnType}
        READS SQL DATA
        DETERMINISTIC
        BEGIN
          RETURN NULL;
        END
      `;
    }

    if (tables.length === 0) {
      return `
        CREATE FUNCTION ${functionName}(
          catalog_type VARCHAR(50),
          catalog_item_id INT,
          field_name VARCHAR(50)
        ) RETURNS ${returnType}
        READS SQL DATA
        DETERMINISTIC
        BEGIN
          RETURN NULL;
        END
      `;
    }

    const tableColumns = await this.dataSource.query(`
      SELECT TABLE_NAME, COLUMN_NAME
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME IN (${tables.map(() => '?').join(',')})
    `, tables);

    const columnsMap = new Map<string, Set<string>>();
    tables.forEach(table => columnsMap.set(table, new Set()));
    tableColumns.forEach((row: { TABLE_NAME: string; COLUMN_NAME: string }) => {
      const columns = columnsMap.get(row.TABLE_NAME);
      if (columns) {
        columns.add(row.COLUMN_NAME);
      }
    });

    const fieldCases = fields
      .map(field => {
        const catalogSubqueries = tables
          .filter(tableName => {
            const columns = columnsMap.get(tableName);
            return columns && columns.has(field);
          })
          .map(tableName => {
            const castType = returnType.replace(/\([^)]*\)/g, '');

            let fieldSelect: string;
            if (sqlType.cast) {
              if (castType === 'TINYINT') {
                fieldSelect = `CAST((SELECT \`${field}\` FROM \`${tableName}\` WHERE id = catalog_item_id LIMIT 1) AS SIGNED)`;
              } else {
                fieldSelect = `CAST((SELECT \`${field}\` FROM \`${tableName}\` WHERE id = catalog_item_id LIMIT 1) AS ${castType})`;
              }
            } else {
              fieldSelect = `(SELECT \`${field}\` FROM \`${tableName}\` WHERE id = catalog_item_id LIMIT 1)`;
            }

            return `WHEN '${tableName}' THEN ${fieldSelect}`;
          }).join('\n          ');

        return `WHEN '${field}' THEN (
        CASE catalog_type
          ${catalogSubqueries}
          ELSE NULL
        END
      )`;
      }).join('\n            ');

    return `
      CREATE FUNCTION ${functionName}(
        catalog_type VARCHAR(50),
        catalog_item_id INT,
        field_name VARCHAR(50)
      ) RETURNS ${returnType}
      READS SQL DATA
      DETERMINISTIC
      BEGIN
        RETURN (
          CASE field_name
            ${fieldCases}
            ELSE NULL
          END
        );
      END
    `;
  }

  async getRecordFun(type: keyof typeof this.castType, additionalFunName?: string) {
    const fields = this.catalogFields[type] || [];
    const sqlType = this.castType[type];
    const functionName = additionalFunName
      ? `get_record${type}_${additionalFunName}`
      : `get_record${type}`;

    if (fields.length === 0) {

      this.initializedFunctions.push({
        type,
        functionName: null,
        fields: [],
        created: false
      });

      const isProduction = process.env.PROJECT === 'production';
      if (!isProduction) {
        console.log(`⏭️  Skipped: ${functionName.padEnd(35)} | Type: ${type.padEnd(12)} → ${sqlType.type.padEnd(15)} | Fields: [${fields.join(', ')}]`);
      }
      return;
    }

    const [functionExists] = await this.dataSource.query(`
        SELECT COUNT(*) as count 
        FROM information_schema.ROUTINES 
        WHERE ROUTINE_SCHEMA = DATABASE() 
        AND ROUTINE_NAME = '${functionName}'
      `);

    if (functionExists.count > 0) {
      await this.dataSource.query(`DROP FUNCTION IF EXISTS ${functionName}`);
    }

    await this.dataSource.query(await this.queryBase(functionName, type));

    this.initializedFunctions.push({
      type,
      functionName,
      fields,
      created: true
    });
    const isProduction = process.env.PROJECT === 'production';
    if (!isProduction) {
      console.log(`✅ Created: ${functionName.padEnd(35)} | Type: ${type.padEnd(12)} → ${sqlType.type.padEnd(15)} | Fields: [${fields.join(', ')}]`);
    } else {
      console.log(`✅ Function ${functionName} created successfully`);
    }
  }

  printSummary() {
    const isProduction = process.env.NODE_ENV === 'production';

    if (isProduction) {
      const created = this.initializedFunctions.filter(f => f.created).length;
      const skipped = this.initializedFunctions.filter(f => !f.created).length;
      console.log(`📊 Catalog functions: ${created} created, ${skipped} skipped`);
      return;
    }

    const created = this.initializedFunctions.filter(f => f.created);
    const skipped = this.initializedFunctions.filter(f => !f.created);

    if (created.length > 0) {
      console.log('\n✅ CREATED FUNCTIONS:');
      console.log('-'.repeat(90));
      created.forEach(({ type, functionName, fields }) => {
        const sqlType = this.castType[type as keyof typeof this.castType];
        console.log(`\n  📌 ${functionName}`);
        console.log(`     Type: ${type} → ${sqlType.type} (cast: ${sqlType.cast ? 'yes' : 'no'})`);
        console.log(`     Fields: ${fields.length > 0 ? fields.join(', ') : 'none'}`);
      });
    }

    if (skipped.length > 0) {
      console.log('\n⏭️  SKIPPED FUNCTIONS (no registered fields):');
      console.log('-'.repeat(90));
      skipped.forEach(({ type }) => {
        const sqlType = this.castType[type as keyof typeof this.castType];
        console.log(`  ⚠️  ${type.padEnd(12)} → ${sqlType.type.padEnd(15)} | Fields: [none]`);
      });
    }
  }
}
